import { gradeAnswer } from '../index.mjs';

export const registry = [
  { id: 'strict-answer-scorer', kind: 'scorer', score: gradeAnswer },
  { id: 'case-insensitive-scorer', kind: 'scorer', score: gradeAnswer }
];
export function listModuleIds(){ return registry.map(item => item.id); }
export function findModule(id){ return registry.find(item => item.id === id) || null; }
