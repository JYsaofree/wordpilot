export const registry = [
  { id: 'load-source-lexicon', kind: 'build-step' },
  { id: 'audit-source-lexicon', kind: 'build-step' },
  { id: 'create-release-payload', kind: 'build-step' },
  { id: 'write-release-file', kind: 'build-step' }
];
export function listModuleIds(){ return registry.map(item => item.id); }
export function findModule(id){ return registry.find(item => item.id === id) || null; }
