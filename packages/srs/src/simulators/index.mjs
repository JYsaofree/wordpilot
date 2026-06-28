import { scheduleReview } from '../index.mjs';

export function simulateReviews(record, grades = []){
  return grades.reduce((current, grade) => scheduleReview(current, grade), record);
}
export const registry = [{ id: 'review-sequence-simulator', kind: 'simulator', run: simulateReviews }];
export function listModuleIds(){ return registry.map(item => item.id); }
export function findModule(id){ return registry.find(item => item.id === id) || null; }
