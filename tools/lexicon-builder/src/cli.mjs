import fs from 'node:fs/promises';
import path from 'node:path';
import { createRelease } from '../../../services/content-api/src/index.mjs';

const input = process.argv[2] || 'gold-lexicon.json';
const output = process.argv[3] || 'content/releases/seed-v37.json';
const raw = JSON.parse(await fs.readFile(input, 'utf8'));
const words = Array.isArray(raw) ? raw : Object.values(raw);
const release = createRelease({ id: path.basename(output, '.json'), words, notes: 'Built by WordPilot lexicon-builder', channel: 'local' });
await fs.mkdir(path.dirname(output), { recursive: true });
await fs.writeFile(output, JSON.stringify({ release, words }, null, 2));
console.log(`lexicon release written: ${output}`);
if (release.status !== 'ready') process.exitCode = 1;
