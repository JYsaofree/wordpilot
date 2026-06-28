import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { auditGoldLexicon } from '../src/lexicon/example-quality.js';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const file = path.join(root, 'gold-lexicon.json');
const lexicon = JSON.parse(fs.readFileSync(file, 'utf8'));
const words = Object.keys(lexicon);
const problems = auditGoldLexicon(lexicon);

if (words.length !== 233) {
  console.error(`Expected 233 gold words, got ${words.length}`);
  process.exit(1);
}
if (problems.length) {
  console.error(`Gold lexicon quality check failed with ${problems.length} problem(s):`);
  for (const p of problems.slice(0, 60)) {
    console.error(`- ${p.word}: ${p.type} :: ${p.detail}`);
  }
  if (problems.length > 60) console.error(`...and ${problems.length - 60} more`);
  process.exit(1);
}
console.log(`Gold lexicon quality check passed: ${words.length} words, distinct examples, no template/grammar/Chinese quality smells.`);
