import { prepareOCRImage } from './image-preprocess.js';
import { extractWordsFromOCR } from './correction-rules.js';
export class OCREngine {
  constructor({ Tesseract = globalThis.Tesseract } = {}){ this.Tesseract = Tesseract; }
  async recognize(file, onProgress = null){
    if(!this.Tesseract) throw new Error('Tesseract.js 未加载');
    const image = await prepareOCRImage(file);
    let worker = null;
    try{
      if(this.Tesseract.createWorker){
        worker = await this.Tesseract.createWorker('eng', 1, { logger:m => onProgress?.(m) });
        const result = await worker.recognize(image);
        return { text:result.data.text, words:extractWordsFromOCR(result.data.text) };
      }
      const result = await this.Tesseract.recognize(image, 'eng', { logger:m => onProgress?.(m) });
      return { text:result.data.text, words:extractWordsFromOCR(result.data.text) };
    }finally{
      try{ await worker?.terminate?.(); }catch{}
    }
  }
}
