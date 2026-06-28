import { normalizeLookupKey } from './text-normalize.js';
import { normalizeLexiconRecord } from './normalizer.js';
export class GoldLexiconService {
  constructor({ url = '/gold-lexicon.json', fetcher = fetch } = {}){
    this.url = url;
    this.fetcher = fetcher;
    this.map = new Map();
    this.ready = false;
    this.error = null;
  }
  async load(){
    try{
      const response = await this.fetcher(this.url, { cache:'force-cache' });
      if(!response.ok) throw new Error(`Gold lexicon HTTP ${response.status}`);
      const json = await response.json();
      this.map = new Map(Object.entries(json).map(([key, value]) => [normalizeLookupKey(key), value]));
      this.ready = true;
      this.error = null;
      return this;
    }catch(error){
      this.ready = false;
      this.error = error;
      return this;
    }
  }
  get(word){ return this.map.get(normalizeLookupKey(word)) || null; }
  has(word){ return this.map.has(normalizeLookupKey(word)); }
  normalize(word, fallback = {}){
    const gold = this.get(word);
    return normalizeLexiconRecord({ word, ...fallback }, gold);
  }
  status(){ return { ready:this.ready, size:this.map.size, error:this.error?.message || '' }; }
  keys(){ return [...this.map.keys()]; }
}
