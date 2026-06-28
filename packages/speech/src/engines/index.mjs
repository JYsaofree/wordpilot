export const registry = [
  { id: 'browser-speech-synthesis', kind: 'speech-engine', priority: 10 },
  { id: 'dictionary-audio', kind: 'speech-engine', priority: 20 },
  { id: 'remote-tts-fallback', kind: 'speech-engine', priority: 1 }
];
export function listModuleIds(){ return registry.map(item => item.id); }
export function findModule(id){ return registry.find(item => item.id === id) || null; }
