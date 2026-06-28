export function migratePayload(payload = {}, targetVersion = 32){
  return { ...payload, schemaVersion: targetVersion, migratedAt: new Date().toISOString() };
}
export const registry = [{ id: 'payload-schema-migration', kind: 'migration', migrate: migratePayload }];
export function listModuleIds(){ return registry.map(item => item.id); }
export function findModule(id){ return registry.find(item => item.id === id) || null; }
