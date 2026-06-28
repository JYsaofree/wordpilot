export const registry = [
  { id: 'audit-lexicon', kind: 'workflow', steps: ['load', 'audit', 'summarize'] },
  { id: 'prepare-release', kind: 'workflow', steps: ['audit', 'diff', 'export'] },
  { id: 'review-blocked-entries', kind: 'workflow', steps: ['filter', 'inspect', 'fix'] }
];
export function listModuleIds(){ return registry.map(item => item.id); }
export function findModule(id){ return registry.find(item => item.id === id) || null; }
