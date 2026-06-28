const DB_NAME = 'wordpilot-db-v20';
const DB_VERSION = 1;
const DB_STORE = 'kv';
const WORDS_KEY = 'wordpilot.v2.words';
const PROGRESS_KEY = 'wordpilot.v2.progress';
const SETTINGS_KEY = 'wordpilot.v2.settings';

let dbPromise = null;

function clone(value){
  return value == null ? value : JSON.parse(JSON.stringify(value));
}

function openDB(){
  if(!('indexedDB' in window)) return Promise.resolve(null);
  if(dbPromise) return dbPromise;
  dbPromise = new Promise((resolve)=>{
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if(!db.objectStoreNames.contains(DB_STORE)) db.createObjectStore(DB_STORE);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => resolve(null);
    req.onblocked = () => resolve(null);
  });
  return dbPromise;
}

export async function readKV(key, fallback){
  try{
    const db = await openDB();
    if(db){
      const value = await new Promise((resolve)=>{
        const tx = db.transaction(DB_STORE,'readonly');
        const req = tx.objectStore(DB_STORE).get(key);
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(undefined);
      });
      if(value !== undefined) return clone(value);
    }
  }catch(e){}
  try{
    const raw = localStorage.getItem(key);
    if(raw) return JSON.parse(raw);
  }catch(e){}
  return clone(fallback);
}

export async function writeKV(key, value){
  const copy = clone(value);
  try{
    const db = await openDB();
    if(db){
      await new Promise((resolve,reject)=>{
        const tx = db.transaction(DB_STORE,'readwrite');
        tx.objectStore(DB_STORE).put(copy,key);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
      return true;
    }
  }catch(e){}
  try{
    localStorage.setItem(key, JSON.stringify(copy));
    return true;
  }catch(e){
    return false;
  }
}

export async function readWords(){ return readKV(WORDS_KEY, []); }
export async function writeWords(words){ return writeKV(WORDS_KEY, words || []); }
export async function readProgress(){ return readKV(PROGRESS_KEY, {queueIds:[], queueStage:'normal'}); }
export async function readSettings(){ return readKV(SETTINGS_KEY, {}); }

export function normalizeWord(raw=''){
  return String(raw).toLowerCase().replace(/[^a-z\-']/g,'').replace(/^[-']+|[-']+$/g,'').trim();
}

export function todayISO(){ return new Date().toISOString().slice(0,10); }
