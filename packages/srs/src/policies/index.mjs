import { scheduleReview, buildDueQueue, applyTrainingFeedback } from '../index.mjs';

export const registry = [
  { id: 'sm2-default', kind: 'policy', scheduleReview },
  { id: 'due-queue', kind: 'policy', buildDueQueue },
  { id: 'weakness-feedback', kind: 'policy', applyTrainingFeedback }
];
export function listModuleIds(){ return registry.map(item => item.id); }
export function findModule(id){ return registry.find(item => item.id === id) || null; }
