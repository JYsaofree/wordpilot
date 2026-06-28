export function createSyncAdapter(repository){
  return {
    async pull(){ return repository.list ? repository.list() : []; },
    async push(records = []){
      if(!repository.saveMany) return { accepted: 0 };
      await repository.saveMany(records);
      return { accepted: records.length };
    }
  };
}
export const registry = [{ id: 'repository-sync-adapter', kind: 'sync-adapter', create: createSyncAdapter }];
export function listModuleIds(){ return registry.map(item => item.id); }
export function findModule(id){ return registry.find(item => item.id === id) || null; }
