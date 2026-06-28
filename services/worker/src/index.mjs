import fs from 'node:fs/promises';
import path from 'node:path';

export function createJob(type, payload = {}, options = {}) {
  return {
    id: options.id || `job_${Date.now()}_${Math.random().toString(36).slice(2)}`,
    type,
    payload,
    status: 'queued',
    priority: Number(options.priority || 0),
    attempts: 0,
    maxAttempts: Number(options.maxAttempts || 3),
    createdAt: new Date().toISOString()
  };
}

export function createInMemoryJobStore(seed = []) {
  const jobs = seed.map(job => ({ ...job }));
  const events = [];
  return createJobStoreAdapter({ jobs, events, save: async () => {} });
}

export async function createFileJobStore(filePath) {
  async function load() {
    try { return JSON.parse(await fs.readFile(filePath, 'utf8')); }
    catch (err) { if (err.code === 'ENOENT') return { jobs: [], events: [] }; throw err; }
  }
  async function save(data) {
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    const tmp = `${filePath}.${process.pid}.${Date.now()}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(data, null, 2));
    await fs.rename(tmp, filePath);
  }
  const data = await load();
  return createJobStoreAdapter({ jobs: data.jobs || [], events: data.events || [], save: async (jobs, events) => save({ jobs, events }) });
}

function createJobStoreAdapter({ jobs, events, save }) {
  return {
    jobs,
    events,
    async persist() { await save(jobs, events); },
    async add(job) { jobs.push(job); events.push({ type: 'enqueue', jobId: job.id, at: new Date().toISOString() }); await this.persist(); return { ...job }; },
    async list(status = null) { return jobs.filter(job => !status || job.status === status).map(job => ({ ...job })); },
    async listEvents() { return events.map(event => ({ ...event })); },
    async update(job) { const idx = jobs.findIndex(item => item.id === job.id); if (idx >= 0) jobs[idx] = job; await this.persist(); return { ...job }; },
    async event(event) { events.push({ ...event, at: event.at || new Date().toISOString() }); await this.persist(); }
  };
}

export function createWorkerQueue(handlers = {}, options = {}) {
  const store = options.store || createInMemoryJobStore();
  return {
    async enqueue(job) { return store.add(job); },
    async list(status = null) { return store.list(status); },
    async events() { return store.listEvents(); },
    async runNext() {
      const available = (await store.list()).filter(item => item.status === 'queued' || item.status === 'retry');
      const job = available.sort((a,b)=>b.priority-a.priority || a.createdAt.localeCompare(b.createdAt))[0];
      if (!job) return null;
      job.status = 'running'; job.attempts += 1; job.startedAt = new Date().toISOString();
      await store.update(job);
      try {
        const handler = handlers[job.type];
        if (!handler) throw new Error(`missing handler: ${job.type}`);
        job.result = await handler(job.payload, job);
        job.status = 'done';
      } catch (err) {
        job.error = err.message;
        job.status = job.attempts >= job.maxAttempts ? 'failed' : 'retry';
      }
      job.updatedAt = new Date().toISOString();
      await store.update(job);
      await store.event({ type: job.status, jobId: job.id, attempts: job.attempts });
      return { ...job };
    },
    async drain(limit = 100) {
      const out = [];
      for (let i = 0; i < limit; i += 1) {
        const done = await this.runNext();
        if (!done) break;
        out.push(done);
      }
      return out;
    }
  };
}

export * from './handlers/index.mjs';
