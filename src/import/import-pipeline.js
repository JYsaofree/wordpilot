import { normalizeLookupKey } from '../lexicon/text-normalize.js';
import { mapWithConcurrency } from '../core/task-queue.js';
export function parseWordInput(text){
  return [...new Set(String(text || '').split(/[\s,，;；]+/).map(normalizeLookupKey).filter(Boolean))];
}
export class ImportPipeline {
  constructor({ lexiconService, existingWords = [] } = {}){
    this.lexiconService = lexiconService;
    this.existing = new Map(existingWords.map(w => [normalizeLookupKey(w.word), w]));
  }
  async import(words, { online = false, concurrency = 5, onProgress = null } = {}){
    const list = parseWordInput(Array.isArray(words) ? words.join('\n') : words);
    const imported = [];
    const skipped = [];
    await mapWithConcurrency(list, async (word, index) => {
      if(this.existing.has(word)){ skipped.push(word); return null; }
      const record = await this.lexiconService.enrich?.(word, { online }) || this.lexiconService.normalize(word);
      this.existing.set(word, record);
      imported.push(record);
      return record;
    }, { concurrency, onProgress });
    return { imported, skipped, total:list.length };
  }
}
