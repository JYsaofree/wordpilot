import { recommendTrainingModes } from '../index.mjs';

export const registry = [
  { id: 'meaning-first', kind: 'strategy', modes: ['choice', 'cloze'] },
  { id: 'spelling-repair', kind: 'strategy', modes: ['spelling', 'dictation'] },
  { id: 'adaptive-recommendation', kind: 'strategy', recommend: recommendTrainingModes }
];
export function listModuleIds(){ return registry.map(item => item.id); }
export function findModule(id){ return registry.find(item => item.id === id) || null; }
