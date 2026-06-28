import fs from 'node:fs/promises';
import { auditLexicon } from '../../../packages/lexicon/src/index.mjs';

const file = process.argv[2] || 'gold-lexicon.json';
const json = JSON.parse(await fs.readFile(file, 'utf8'));
const words = Array.isArray(json) ? json : Object.values(json);
const audit = auditLexicon(words);
console.log(JSON.stringify(audit, null, 2));
if (audit.blocked) process.exitCode = 1;
