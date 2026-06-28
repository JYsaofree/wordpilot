import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { auditLexicon } from '../../../packages/lexicon/src/index.mjs';
import { createReleaseManifest } from '../../../packages/core/src/index.mjs';
import { readJsonFile, writeJsonFile } from '../../../packages/storage/src/index.mjs';

export const CONTENT_API_VERSION = 37;

export function checksumJson(value) {
  return crypto.createHash('sha256').update(JSON.stringify(value)).digest('hex');
}

export function createRelease({ id, words = [], notes = '', previous = [], channel = 'local', allowBlocked = false } = {}) {
  if (!id) throw new Error('release id is required');
  const audit = auditLexicon(words);
  const diff = diffReleases(previous, words);
  const status = audit.blocked && !allowBlocked ? 'blocked' : 'ready';
  const manifest = createReleaseManifest({ id, version: CONTENT_API_VERSION, wordCount: words.length, notes });
  const release = {
    ...manifest,
    channel,
    audit,
    diff,
    artifacts: { lexicon: `${id}.json`, manifest: `${id}.manifest.json`, audit: `${id}.audit.json` },
    checksums: {},
    status,
    words: status === 'ready' ? words : [],
    blockedWords: audit.issues.filter(issue => issue.severity === 'error').map(issue => issue.word).filter(Boolean)
  };
  release.checksums.lexicon = checksumJson(release.words || []);
  release.checksums.audit = checksumJson(audit);
  release.checksums.manifest = checksumJson({ ...release, words: undefined, audit: undefined });
  return release;
}

export function diffReleases(previous = [], next = []) {
  const oldMap = new Map(previous.map(w => [w.word, w]));
  const newMap = new Map(next.map(w => [w.word, w]));
  return {
    added: next.filter(w => !oldMap.has(w.word)).map(w => w.word),
    removed: previous.filter(w => !newMap.has(w.word)).map(w => w.word),
    changed: next.filter(w => oldMap.has(w.word) && JSON.stringify(oldMap.get(w.word)) !== JSON.stringify(w)).map(w => w.word)
  };
}

export function createContentRepository(seed = []) {
  const releases = new Map(seed.map(release => [release.id, structuredClone(release)]));
  let latestId = seed.at(-1)?.id || null;
  return createRepositoryAdapter({
    async saveRelease(release, latest = false) { releases.set(release.id, structuredClone(release)); if (latest) latestId = release.id; return structuredClone(release); },
    async getRelease(id) { return releases.has(id) ? structuredClone(releases.get(id)) : null; },
    async listReleases() { return [...releases.values()].map(item => structuredClone(item)); },
    async getLatestId() { return latestId; },
    async setLatestId(id) { latestId = id; }
  });
}

export function createFileContentRepository(baseDir = 'data/content/releases') {
  const indexPath = path.join(baseDir, 'index.json');
  const latestPath = path.join(baseDir, 'latest.json');
  async function releasePath(id, name = 'release') { return path.join(baseDir, id, `${name}.json`); }
  async function loadIndex() { return await readJsonFile(indexPath, { ids: [] }) || { ids: [] }; }
  async function saveIndex(index) { return writeJsonFile(indexPath, { ids: [...new Set(index.ids || [])] }); }
  async function writeArtifacts(release) {
    await fs.mkdir(path.join(baseDir, release.id), { recursive: true });
    await writeJsonFile(await releasePath(release.id, 'release'), release);
    await writeJsonFile(await releasePath(release.id, 'lexicon'), release.words || []);
    await writeJsonFile(await releasePath(release.id, 'manifest'), { ...release, words: undefined, audit: undefined });
    await writeJsonFile(await releasePath(release.id, 'audit'), release.audit);
  }
  return createRepositoryAdapter({
    async saveRelease(release, latest = false) {
      await writeArtifacts(release);
      const index = await loadIndex();
      index.ids = [...new Set([...(index.ids || []), release.id])];
      await saveIndex(index);
      if (latest) await writeJsonFile(latestPath, { id: release.id, updatedAt: new Date().toISOString() });
      return structuredClone(release);
    },
    async getRelease(id) { return readJsonFile(await releasePath(id, 'release'), null); },
    async listReleases() {
      const index = await loadIndex();
      const list = [];
      for (const id of index.ids || []) {
        const release = await readJsonFile(await releasePath(id, 'release'), null);
        if (release) list.push(release);
      }
      return list;
    },
    async getLatestId() { return (await readJsonFile(latestPath, null))?.id || null; },
    async setLatestId(id) { await writeJsonFile(latestPath, { id, updatedAt: new Date().toISOString() }); }
  });
}

function createRepositoryAdapter(io) {
  return {
    async publish(release) {
      if (release.status === 'blocked') {
        const error = new Error('release blocked by content audit');
        error.status = 422;
        error.release = release;
        throw error;
      }
      return io.saveRelease(release, true);
    },
    async stage(release) { return io.saveRelease(release, false); },
    async get(id) { return id ? io.getRelease(id) : null; },
    async latest() {
      const latestId = await io.getLatestId();
      if (latestId) return io.getRelease(latestId);
      const releases = await io.listReleases();
      return releases.sort((a,b)=>String(b.createdAt).localeCompare(String(a.createdAt)))[0] || null;
    },
    async list() { return io.listReleases(); },
    async rollback(id) { const release = await io.getRelease(id); if (!release) return null; await io.setLatestId(id); return release; },
    async artifact(id, name = 'lexicon') {
      const release = await io.getRelease(id);
      if (!release) return null;
      if (name === 'manifest') return { ...release, words: undefined, audit: undefined };
      if (name === 'audit') return release.audit;
      return { release: { ...release, words: undefined, audit: undefined }, words: release.words || [] };
    }
  };
}

export function createContentServer(repository = createContentRepository()) {
  return http.createServer(async (req, res) => {
    res.setHeader('content-type', 'application/json; charset=utf-8');
    try {
      const url = new URL(req.url, 'http://localhost');
      if (req.method === 'GET' && url.pathname === '/health') return res.end(JSON.stringify({ ok: true, service: 'content-api', version: CONTENT_API_VERSION }));
      if (req.method === 'GET' && url.pathname === '/releases') return res.end(JSON.stringify(await repository.list()));
      if (req.method === 'GET' && url.pathname === '/releases/latest') return res.end(JSON.stringify(await repository.latest()));
      if (req.method === 'GET' && url.pathname.match(/^\/releases\/[^/]+\/diff$/)) {
        const id = decodeURIComponent(url.pathname.split('/')[2]);
        const current = await repository.get(id);
        const previous = await repository.get(url.searchParams.get('previous')) || { words: [] };
        return res.end(JSON.stringify(diffReleases(previous.words || [], current?.words || [])));
      }
      if (req.method === 'GET' && url.pathname.match(/^\/releases\/[^/]+\/artifacts\/[^/]+$/)) {
        const [, , id, , name] = url.pathname.split('/');
        const artifact = await repository.artifact(decodeURIComponent(id), decodeURIComponent(name));
        if (!artifact) { res.statusCode = 404; return res.end(JSON.stringify({ error: 'not_found' })); }
        return res.end(JSON.stringify(artifact));
      }
      if (req.method === 'GET' && url.pathname.startsWith('/releases/')) {
        const release = await repository.get(decodeURIComponent(url.pathname.split('/').pop()));
        if (!release) { res.statusCode = 404; return res.end(JSON.stringify({ error: 'not_found' })); }
        return res.end(JSON.stringify(release));
      }
      if (req.method === 'POST' && url.pathname === '/releases') {
        const body = await readJson(req);
        const release = createRelease(body);
        const published = body.stageOnly ? await repository.stage(release) : await repository.publish(release);
        return res.end(JSON.stringify(published));
      }
      if (req.method === 'POST' && url.pathname.startsWith('/rollback/')) {
        const release = await repository.rollback(decodeURIComponent(url.pathname.split('/').pop()));
        if (!release) { res.statusCode = 404; return res.end(JSON.stringify({ error: 'not_found' })); }
        return res.end(JSON.stringify(release));
      }
      res.statusCode = 404; return res.end(JSON.stringify({ error: 'not_found' }));
    } catch (err) {
      res.statusCode = err.status || 400;
      return res.end(JSON.stringify({ error: err.message, release: err.release }));
    }
  });
}

async function readJson(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  if (!chunks.length) return {};
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8')); }
  catch { const error = new Error('invalid json'); error.status = 400; throw error; }
}
