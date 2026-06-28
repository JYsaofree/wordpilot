export const registry = [
  { id: 'health', method: 'GET', path: '/health' },
  { id: 'sync-pull-get', method: 'GET', path: '/sync/pull' },
  { id: 'sync-pull-post', method: 'POST', path: '/sync/pull' },
  { id: 'sync-push', method: 'POST', path: '/sync/push' },
  { id: 'sync-devices', method: 'GET', path: '/sync/devices' },
  { id: 'sync-conflicts', method: 'GET', path: '/sync/conflicts' }
];
export function listModuleIds(){ return registry.map(item => item.id); }
export function findModule(id){ return registry.find(item => item.id === id) || null; }
