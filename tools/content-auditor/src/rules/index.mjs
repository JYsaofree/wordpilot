export const registry = [
  { id: 'required-fields', kind: 'content-rule' },
  { id: 'example-distinctness', kind: 'content-rule' },
  { id: 'template-sentence-ban', kind: 'content-rule' },
  { id: 'translation-naturalness', kind: 'content-rule' }
];
export function listModuleIds(){ return registry.map(item => item.id); }
export function findModule(id){ return registry.find(item => item.id === id) || null; }
