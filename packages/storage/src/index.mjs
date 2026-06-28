import fs from 'node:fs/promises';
import path from 'node:path';

export function createMemoryRepository(seed = []) {
  const records = new Map(seed.map(record => [record.id, structuredClone(record)]));
  return {
    async get(id) { return records.has(id) ? structuredClone(records.get(id)) : null; },
    async put(record) { records.set(record.id, structuredClone(record)); return structuredClone(record); },
    async remove(id) { return records.delete(id); },
    async list() { return [...records.values()].map(item => structuredClone(item)); },
    async clear() { records.clear(); }
  };
}

export function createFileRepository(filePath) {
  if (!filePath) throw new Error('filePath is required');
  async function load() {
    try {
      const text = await fs.readFile(filePath, 'utf8');
      return JSON.parse(text || '{}');
    } catch (err) {
      if (err.code === 'ENOENT') return {};
      throw err;
    }
  }
  async function save(data) {
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    const temp = `${filePath}.tmp`;
    await fs.writeFile(temp, JSON.stringify(data, null, 2));
    await fs.rename(temp, filePath);
  }
  return {
    async get(id) { const data = await load(); return data[id] ? structuredClone(data[id]) : null; },
    async put(record) { const data = await load(); data[record.id] = structuredClone(record); await save(data); return structuredClone(record); },
    async remove(id) { const data = await load(); const ok = Boolean(data[id]); delete data[id]; await save(data); return ok; },
    async list() { return Object.values(await load()).map(item => structuredClone(item)); },
    async clear() { await save({}); }
  };
}

export function createBackupPayload({ words = [], progress = {}, settings = {}, version = '30.0.0' } = {}) {
  return { kind: 'wordpilot-backup', version, createdAt: new Date().toISOString(), words, progress, settings };
}

export function validateBackupPayload(payload) {
  const issues = [];
  if (payload?.kind !== 'wordpilot-backup') issues.push('backup kind mismatch');
  if (!Array.isArray(payload?.words)) issues.push('backup words must be an array');
  if (issues.length) return { ok: false, issues };
  return { ok: true, issues };
}

export * from './file/json-store.mjs';
