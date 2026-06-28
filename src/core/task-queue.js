export class TaskQueue {
  constructor({ concurrency = 1, delay = 0, yieldEvery = 1 } = {}){
    this.concurrency = Math.max(1, concurrency);
    this.delay = Math.max(0, delay);
    this.yieldEvery = Math.max(1, yieldEvery);
    this.running = 0;
    this.queue = [];
    this.doneCount = 0;
    this.cancelled = false;
  }
  add(task, meta = {}){
    return new Promise((resolve, reject) => {
      this.queue.push({ task, meta, resolve, reject });
      this.pump();
    });
  }
  cancel(){
    this.cancelled = true;
    while(this.queue.length){
      const item = this.queue.shift();
      item.reject(new Error('TaskQueue cancelled'));
    }
  }
  async pump(){
    if(this.cancelled) return;
    while(this.running < this.concurrency && this.queue.length){
      const item = this.queue.shift();
      this.running += 1;
      Promise.resolve()
        .then(item.task)
        .then(item.resolve, item.reject)
        .finally(async () => {
          this.running -= 1;
          this.doneCount += 1;
          if(this.delay) await new Promise(r => setTimeout(r, this.delay));
          if(this.doneCount % this.yieldEvery === 0) await yieldToMain();
          this.pump();
        });
    }
  }
  async idle(){
    while(this.running || this.queue.length) await new Promise(r => setTimeout(r, 16));
  }
}
export function yieldToMain(){
  return new Promise(resolve => {
    if(typeof requestIdleCallback === 'function') requestIdleCallback(() => resolve(), { timeout: 80 });
    else if(typeof requestAnimationFrame === 'function') requestAnimationFrame(() => resolve());
    else setTimeout(resolve, 0);
  });
}
export async function mapWithConcurrency(items, worker, { concurrency = 4, delay = 0, onProgress = null } = {}){
  const results = new Array(items.length);
  let cursor = 0;
  let completed = 0;
  async function run(){
    while(cursor < items.length){
      const index = cursor++;
      try{ results[index] = { status:'fulfilled', value: await worker(items[index], index) }; }
      catch(error){ results[index] = { status:'rejected', reason:error }; }
      completed += 1;
      if(onProgress) onProgress({ completed, total: items.length, item: items[index], index });
      if(delay) await new Promise(r => setTimeout(r, delay));
      if(completed % 8 === 0) await yieldToMain();
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, run));
  return results;
}
