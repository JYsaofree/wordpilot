import { parseWordInput } from '../import/import-pipeline.js';
import { normalizeLookupKey } from '../lexicon/text-normalize.js';

export function correctOCRWord(word){
  const value = normalizeLookupKey(word).replace(/rn/g, 'm').replace(/0/g, 'o').replace(/1/g, 'l');
  return value;
}

export async function ensureTesseractLoaded(){
  if(window.Tesseract) return true;
  const sources = [
    'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js',
    'https://unpkg.com/tesseract.js@5/dist/tesseract.min.js'
  ];
  for(const src of sources){
    const ok = await new Promise(resolve => {
      const script = document.createElement('script');
      script.src = src;
      script.async = true;
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.head.appendChild(script);
    });
    if(ok && window.Tesseract) return true;
  }
  return false;
}

export async function recognizeWordsFromImage(file, onProgress){
  if(!file) return [];
  const ok = await ensureTesseractLoaded();
  if(!ok) throw new Error('OCR 库加载失败。个人离线使用时，可先手动输入或在有网络时重新打开本页让 OCR 库完成首次加载。');
  const result = await window.Tesseract.recognize(file, 'eng', { logger:onProgress });
  return parseWordInput(result?.data?.text || '').map(raw => ({ raw, word:correctOCRWord(raw), fixed:correctOCRWord(raw) !== raw }));
}
