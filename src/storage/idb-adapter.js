// Keep the stable legacy database namespace so upgrades do not hide existing personal data.
export class IndexedDBAdapter {
  constructor({ dbName = 'wordpilot-db-v25', storeName = 'kv', version = 1 } = {}){
    this.dbName = dbName;
    this.storeName = storeName;
    this.version = version;
    this.dbPromise = null;
  }
  open(){
    if(this.dbPromise) return this.dbPromise;
    this.dbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.version);
      request.onupgradeneeded = () => {
        const db = request.result;
        if(!db.objectStoreNames.contains(this.storeName)) db.createObjectStore(this.storeName);
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    return this.dbPromise;
  }
  async get(key){
    const db = await this.open();
    return await txRequest(db.transaction(this.storeName, 'readonly').objectStore(this.storeName).get(key));
  }
  async set(key, value){
    const db = await this.open();
    return await txRequest(db.transaction(this.storeName, 'readwrite').objectStore(this.storeName).put(value, key));
  }
  async delete(key){
    const db = await this.open();
    return await txRequest(db.transaction(this.storeName, 'readwrite').objectStore(this.storeName).delete(key));
  }
  async keys(){
    const db = await this.open();
    return await txRequest(db.transaction(this.storeName, 'readonly').objectStore(this.storeName).getAllKeys());
  }
}
function txRequest(request){
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
export class MemoryAdapter {
  constructor(){ this.map = new Map(); }
  async get(key){ return this.map.get(key); }
  async set(key, value){ this.map.set(key, value); return value; }
  async delete(key){ this.map.delete(key); }
  async keys(){ return [...this.map.keys()]; }
}
