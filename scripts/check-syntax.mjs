import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const root = path.dirname(path.dirname(new URL(import.meta.url).pathname));
const ignored = new Set(['node_modules', '.git', '.vite', 'coverage']);
const targets = [];
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (ignored.has(entry.name)) continue;
      walk(p);
    } else if (/\.(mjs|js|cjs)$/.test(entry.name)) {
      targets.push(p);
    }
  }
}
walk(root);
for (const file of targets) {
  const result = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' });
  if (result.status !== 0) {
    console.error(`Syntax check failed: ${path.relative(root, file)}`);
    console.error(result.stderr || result.stdout);
    process.exit(result.status || 1);
  }
}
console.log(`syntax ok: ${targets.length} JS/MJS/CJS files checked`);
