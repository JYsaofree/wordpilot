export class WriteBehindBuffer {
  constructor({ flushDelay = 250 } = {}){
    this.flushDelay = flushDelay;
    this.pending = new Map();
    this.timer = null;
    this.flushing = Promise.resolve();
  }
  schedule(key, value, writer){
    this.pending.set(key, { value, writer });
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.flush(), this.flushDelay);
  }
  async flush(){
    clearTimeout(this.timer);
    const batch = [...this.pending.entries()];
    this.pending.clear();
    this.flushing = this.flushing.then(async () => {
      for(const [key, item] of batch) await item.writer(key, item.value);
    });
    return this.flushing;
  }
}
