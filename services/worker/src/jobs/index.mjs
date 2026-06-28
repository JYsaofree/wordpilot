export const registry = [
  { id: 'lexicon.audit', kind: 'job', retries: 2 },
  { id: 'release.prepare', kind: 'job', retries: 2 },
  { id: 'sync.compact', kind: 'job', retries: 1 }
];
export function listModuleIds(){ return registry.map(item => item.id); }
export function findModule(id){ return registry.find(item => item.id === id) || null; }
