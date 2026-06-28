import fs from 'node:fs/promises';
import { createJob, createWorkerQueue, DEFAULT_HANDLERS, createFileJobStore } from './index.mjs';

const [, , type = 'lexicon.audit', input = 'gold-lexicon.json'] = process.argv;
let payload = {};
if (type.includes('lexicon') || type.includes('release')) {
  const json = JSON.parse(await fs.readFile(input, 'utf8'));
  payload = { words: Array.isArray(json) ? json : Object.values(json), id: `worker-v37-${Date.now()}` };
}
const store = await createFileJobStore(process.env.WORDPILOT_JOB_FILE || 'data/worker/jobs.json');
const queue = createWorkerQueue(DEFAULT_HANDLERS, { store });
await queue.enqueue(createJob(type, payload));
const results = await queue.drain();
console.log(JSON.stringify(results, null, 2));
