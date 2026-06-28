import http from 'node:http';
import { createMemoryRepository, createJsonCollection } from '../../../packages/storage/src/index.mjs';
import { validateSyncEnvelope, toProblemDetails } from '../../../packages/core/src/index.mjs';

export const SYNC_API_VERSION = 37;

export function compareClock(a = {}, b = {}) {
  const av = Number(a.version || 0);
  const bv = Number(b.version || 0);
  if (av !== bv) return av - bv;
  return Date.parse(a.updatedAt || 0) - Date.parse(b.updatedAt || 0);
}

export function mergeRecords(local = {}, remote = {}) {
  const cmp = compareClock(local, remote);
  if (cmp < 0) return { ...local, ...remote, conflict: false, mergedAt: new Date().toISOString() };
  if (cmp > 0) return { ...remote, ...local, conflict: false, mergedAt: new Date().toISOString() };
  const conflict = JSON.stringify(local) !== JSON.stringify(remote);
  return { ...remote, ...local, conflict, mergedAt: new Date().toISOString() };
}

export function createSyncEnvelope({ userId = 'local-user', deviceId, deviceLabel = '', records = [], since = null } = {}) {
  if (!deviceId) throw new Error('deviceId is required');
  return { kind: 'wordpilot-sync-envelope', version: 3, userId, deviceId, deviceLabel, since, records, createdAt: new Date().toISOString() };
}

export function createDeviceRegistry(seed = [], { repository = null } = {}) {
  const devices = new Map(seed.map(device => [device.id, { ...device }]));
  async function get(id) { return repository ? repository.get(id) : devices.get(id) || null; }
  async function put(device) { if (repository) return repository.put(device); devices.set(device.id, { ...device }); return { ...device }; }
  async function listAll() { return repository ? repository.list() : [...devices.values()].map(device => ({ ...device })); }
  return {
    async register({ id, userId = 'local-user', label = 'Unnamed device' }) {
      if (!id) throw new Error('device id is required');
      const current = await get(id) || {};
      const device = { ...current, id, userId, label: label || current.label || id, revoked: false, lastSeenAt: new Date().toISOString() };
      return put(device);
    },
    async touch(id) {
      const device = await get(id);
      if (!device || device.revoked) return null;
      device.lastSeenAt = new Date().toISOString();
      return put(device);
    },
    async revoke(id, userId = null) {
      const device = await get(id);
      if (!device || (userId && device.userId !== userId)) return null;
      return put({ ...device, revoked: true, revokedAt: new Date().toISOString() });
    },
    async list(userId = null) {
      return (await listAll()).filter(device => !userId || device.userId === userId).map(device => ({ ...device }));
    }
  };
}

export function createPersistentDeviceRegistry(filePath) {
  return createDeviceRegistry([], { repository: createJsonCollection(filePath) });
}

export function createConflictStore(seed = [], { repository = null } = {}) {
  const conflicts = new Map(seed.map(item => [item.id, { ...item }]));
  async function put(item) { if (repository) return repository.put(item); conflicts.set(item.id, { ...item }); return { ...item }; }
  async function listAll() { return repository ? repository.list() : [...conflicts.values()].map(item => ({ ...item })); }
  async function get(id) { return repository ? repository.get(id) : conflicts.get(id) || null; }
  async function remove(id) { if (repository) return repository.remove(id); return conflicts.delete(id); }
  return {
    async add(conflict) { const item = { ...conflict, recordedAt: new Date().toISOString(), resolved: false }; return put(item); },
    async list(userId = null) { return (await listAll()).filter(item => !userId || item.userId === userId).map(item => ({ ...item })); },
    async resolve(id, userId = null) {
      const current = await get(id);
      if (!current || (userId && current.userId !== userId)) return null;
      return put({ ...current, resolved: true, resolvedAt: new Date().toISOString() });
    },
    async clear(id, userId = null) {
      const current = await get(id);
      if (!current || (userId && current.userId !== userId)) return false;
      return remove(id);
    }
  };
}

export function createPersistentConflictStore(filePath) {
  return createConflictStore([], { repository: createJsonCollection(filePath) });
}

function userOwns(record = {}, userId = null) {
  return !userId || record.userId === userId || !record.userId;
}

function problem(status, error, message = error) {
  const err = new Error(message);
  err.problem = { status, error, message };
  return err;
}

export function createSyncService({ repository = createMemoryRepository(), devices = createDeviceRegistry(), conflicts = createConflictStore() } = {}) {
  return {
    async pull({ since = null, userId = null, limit = 1000 } = {}) {
      const records = await repository.list();
      const filtered = records
        .filter(item => userOwns(item, userId))
        .filter(item => !since || Date.parse(item.updatedAt || 0) > Date.parse(since))
        .sort((a,b) => String(a.updatedAt || '').localeCompare(String(b.updatedAt || '')))
        .slice(0, Number(limit || 1000));
      return { kind: 'wordpilot-sync-pull', records: filtered, serverTime: new Date().toISOString() };
    },
    async push(envelope) {
      const validation = validateSyncEnvelope(envelope);
      if (!validation.ok) {
        const error = new Error('invalid sync envelope');
        error.problem = toProblemDetails({ issues: validation.issues });
        throw error;
      }
      await devices.register({ id: envelope.deviceId, userId: envelope.userId, label: envelope.deviceLabel || envelope.deviceId });
      const accepted = [];
      const conflictItems = [];
      const rejected = [];
      for (const record of envelope.records || []) {
        if (!record?.id) { rejected.push({ reason: 'missing id', record }); continue; }
        if (record.userId && record.userId !== envelope.userId) { rejected.push({ reason: 'user mismatch', id: record.id }); continue; }
        const previous = await repository.get(record.id);
        if (previous?.userId && previous.userId !== envelope.userId) { rejected.push({ reason: 'forbidden', id: record.id }); continue; }
        const normalized = { ...record, userId: envelope.userId, deviceId: envelope.deviceId, updatedAt: record.updatedAt || new Date().toISOString() };
        const merged = previous ? mergeRecords(previous, normalized) : { ...normalized, version: Number(normalized.version || 1), conflict: false };
        await repository.put(merged);
        accepted.push(merged.id);
        if (merged.conflict) {
          const item = await conflicts.add({ id: `conflict_${merged.id}_${Date.now()}`, userId: envelope.userId, recordId: merged.id, local: previous, remote: normalized, merged });
          conflictItems.push(item);
        }
      }
      return { kind: 'wordpilot-sync-result', accepted, conflicts: conflictItems, rejected, serverTime: new Date().toISOString(), devices: await devices.list(envelope.userId) };
    },
    async devices(userId = null) { return devices.list(userId); },
    async revokeDevice(id, userId = null) { return devices.revoke?.(id, userId) || null; },
    async conflicts(userId = null) { return conflicts.list(userId); },
    async resolveConflict(id, userId = null) { return conflicts.resolve?.(id, userId) || null; }
  };
}

function parseTokenUsers(input = {}) {
  if (typeof input === 'string') {
    try { return JSON.parse(input); } catch { return {}; }
  }
  return input && typeof input === 'object' ? input : {};
}

function resolveAuth(req, { authToken = process.env.WORDPILOT_SYNC_TOKEN || '', authUserId = process.env.WORDPILOT_SYNC_USER || '', tokenUsers = process.env.WORDPILOT_SYNC_USERS || {} } = {}) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  const users = parseTokenUsers(tokenUsers);
  if (Object.keys(users).length) {
    if (!token || !users[token]) throw problem(401, 'unauthorized', 'valid bearer token is required');
    return { userId: users[token], token };
  }
  if (authToken) {
    if (header !== `Bearer ${authToken}`) throw problem(401, 'unauthorized', 'valid bearer token is required');
    return { userId: authUserId || null, token };
  }
  return { userId: null, token: null };
}

function enforceUser(auth, requestedUserId) {
  if (!auth.userId) return requestedUserId || null;
  if (requestedUserId && requestedUserId !== auth.userId) throw problem(403, 'forbidden_user', 'token is not allowed to access the requested user');
  return auth.userId;
}

export function createServer(syncService = createSyncService(), authOptions = {}) {
  return http.createServer(async (req, res) => {
    res.setHeader('content-type', 'application/json; charset=utf-8');
    try {
      const auth = resolveAuth(req, authOptions);
      const url = new URL(req.url, 'http://localhost');
      if (req.method === 'GET' && url.pathname === '/health') return res.end(JSON.stringify({ ok: true, service: 'sync-api', version: SYNC_API_VERSION, authBoundUser: Boolean(auth.userId) }));
      if ((req.method === 'GET' || req.method === 'POST') && url.pathname === '/sync/pull') {
        const body = req.method === 'POST' ? await readJson(req) : {};
        const userId = enforceUser(auth, body.userId || url.searchParams.get('userId'));
        return res.end(JSON.stringify(await syncService.pull({ since: body.since || url.searchParams.get('since'), userId, limit: body.limit || url.searchParams.get('limit') })));
      }
      if (req.method === 'POST' && url.pathname === '/sync/push') {
        const body = await readJson(req);
        const userId = enforceUser(auth, body.userId);
        return res.end(JSON.stringify(await syncService.push({ ...body, userId: userId || body.userId || 'local-user' })));
      }
      if (req.method === 'GET' && url.pathname === '/sync/devices') return res.end(JSON.stringify(await syncService.devices(enforceUser(auth, url.searchParams.get('userId')))));
      if (req.method === 'DELETE' && url.pathname.startsWith('/sync/devices/')) {
        const userId = enforceUser(auth, url.searchParams.get('userId'));
        const device = await syncService.revokeDevice(decodeURIComponent(url.pathname.split('/').pop()), userId);
        if (!device) { res.statusCode = 404; return res.end(JSON.stringify({ error: 'not_found' })); }
        return res.end(JSON.stringify(device));
      }
      if (req.method === 'GET' && url.pathname === '/sync/conflicts') return res.end(JSON.stringify(await syncService.conflicts(enforceUser(auth, url.searchParams.get('userId')))));
      if (req.method === 'POST' && url.pathname.startsWith('/sync/conflicts/')) {
        const userId = enforceUser(auth, url.searchParams.get('userId'));
        const item = await syncService.resolveConflict(decodeURIComponent(url.pathname.split('/').pop()), userId);
        if (!item) { res.statusCode = 404; return res.end(JSON.stringify({ error: 'not_found' })); }
        return res.end(JSON.stringify(item));
      }
      res.statusCode = 404; return res.end(JSON.stringify({ error: 'not_found' }));
    } catch (err) {
      res.statusCode = err.problem?.status || 400;
      return res.end(JSON.stringify(err.problem || { error: err.message }));
    }
  });
}

async function readJson(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  if (!chunks.length) return {};
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8')); }
  catch { const error = new Error('invalid json'); error.problem = { status: 400, error: 'invalid_json' }; throw error; }
}
