import { createWordRecord, createReviewState, createTrainingEvent } from '../index.mjs';

export const registry = [
  { id: 'word-record', kind: 'model', create: createWordRecord },
  { id: 'review-state', kind: 'model', create: createReviewState },
  { id: 'training-event', kind: 'model', create: createTrainingEvent }
];
export function listModuleIds(){ return registry.map(item => item.id); }
export function findModule(id){ return registry.find(item => item.id === id) || null; }
