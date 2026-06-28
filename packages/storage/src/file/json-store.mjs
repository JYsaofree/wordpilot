import fs from 'node:fs/promises';
import path from 'node:path';

export async function readJsonFile(filePath, fallback = null) {
  try {
    const text = await fs.readFile(filePath, 'utf8');
    return text.trim() ? JSON.parse(text) : fallback;
  } catch (err) {
    if (err.code === 'ENOENT') return fallback;
    throw err;
  }
}

export async function writeJsonFile(filePath, data) {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  const temp = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(temp, JSON.stringify(data, null, 2));
  await fs.rename(temp, filePath);
  return data;
}

export function createJsonCollection(filePath, { key = 'id' } = {}) {
  async function loadMap() {
    const data = await readJsonFile(filePath, {});
    return data && typeof data === 'object' && !Array.isArray(data) ? data : {};
  }
  return {
    async list() { return Object.values(await loadMap()).map(item => structuredClone(item)); },
    async get(id) { const map = await loadMap(); return map[id] ? structuredClone(map[id]) : null; },
    async put(record) {
      const id = record?.[key];
      if (!id) throw new Error(`record.${key} is required`);
      const map = await loadMap();
      map[id] = structuredClone(record);
      await writeJsonFile(filePath, map);
      return structuredClone(record);
    },
    async remove(id) {
      const map = await loadMap();
      const existed = Boolean(map[id]);
      delete map[id];
      await writeJsonFile(filePath, map);
      return existed;
    },
    async clear() { await writeJsonFile(filePath, {}); }
  };
}
