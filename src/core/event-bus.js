export class EventBus {
  constructor(){
    this.listeners = new Map();
    this.history = [];
    this.maxHistory = 200;
  }
  on(type, handler){
    if(!this.listeners.has(type)) this.listeners.set(type, new Set());
    this.listeners.get(type).add(handler);
    return () => this.off(type, handler);
  }
  once(type, handler){
    const off = this.on(type, (payload, event) => {
      off();
      handler(payload, event);
    });
    return off;
  }
  off(type, handler){
    this.listeners.get(type)?.delete(handler);
    if(this.listeners.get(type)?.size === 0) this.listeners.delete(type);
  }
  emit(type, payload = {}){
    const event = { type, payload, time: Date.now() };
    this.history.push(event);
    if(this.history.length > this.maxHistory) this.history.shift();
    for(const handler of this.listeners.get(type) || []){
      try{ handler(payload, event); }
      catch(error){ console.error('[EventBus]', type, error); }
    }
    for(const handler of this.listeners.get('*') || []){
      try{ handler(payload, event); }
      catch(error){ console.error('[EventBus:*]', type, error); }
    }
    return event;
  }
  clear(){ this.listeners.clear(); this.history.length = 0; }
}
export const appEvents = new EventBus();
