export const registry = [
  { id: 'word.created', kind: 'domain-event' },
  { id: 'review.graded', kind: 'domain-event' },
  { id: 'training.answered', kind: 'domain-event' },
  { id: 'backup.exported', kind: 'domain-event' }
];
export function listModuleIds(){ return registry.map(item => item.id); }
export function findModule(id){ return registry.find(item => item.id === id) || null; }
