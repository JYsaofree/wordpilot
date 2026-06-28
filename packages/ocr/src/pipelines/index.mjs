export const registry = [
  { id: 'image-preprocess', kind: 'ocr-pipeline-step' },
  { id: 'tesseract-recognition', kind: 'ocr-pipeline-step' },
  { id: 'english-word-correction', kind: 'ocr-pipeline-step' }
];
export function listModuleIds(){ return registry.map(item => item.id); }
export function findModule(id){ return registry.find(item => item.id === id) || null; }
