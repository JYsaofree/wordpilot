export const registry = [
  { id: 'health', method: 'GET', path: '/health' },
  { id: 'release-list', method: 'GET', path: '/releases' },
  { id: 'release-create', method: 'POST', path: '/releases' },
  { id: 'release-latest', method: 'GET', path: '/releases/latest' },
  { id: 'release-detail', method: 'GET', path: '/releases/:id' },
  { id: 'release-diff', method: 'GET', path: '/releases/:id/diff' },
  { id: 'release-artifact', method: 'GET', path: '/releases/:id/artifacts/:name' },
  { id: 'release-rollback', method: 'POST', path: '/rollback/:id' }
];
export function listModuleIds(){ return registry.map(item => item.id); }
export function findModule(id){ return registry.find(item => item.id === id) || null; }
