import fs from 'node:fs/promises';
import path from 'node:path';
import { createAdminState, renderAdminHtml, exportAuditJson, exportReleaseJson } from './index.mjs';

const lexiconPath = process.argv[2] || 'gold-lexicon.json';
const outDir = process.argv[3] || 'dist/admin';
const raw = JSON.parse(await fs.readFile(lexiconPath, 'utf8'));
const words = Array.isArray(raw) ? raw : Object.values(raw);
const state = createAdminState(words);
await fs.mkdir(outDir, { recursive: true });
await fs.writeFile(path.join(outDir, 'index.html'), renderAdminHtml(state));
await fs.writeFile(path.join(outDir, 'audit.json'), JSON.stringify(exportAuditJson(state), null, 2));
await fs.writeFile(path.join(outDir, 'release.json'), JSON.stringify(exportReleaseJson(state, 'admin-v37'), null, 2));
console.log(`admin static built: ${outDir}`);
