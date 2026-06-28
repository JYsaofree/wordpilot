import fs from 'node:fs';
import path from 'node:path';

const root = path.dirname(path.dirname(new URL(import.meta.url).pathname));
const ignored = new Set(['node_modules', '.git', 'dist', 'coverage']);
const indexFiles = [];
function walk(dir) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (ignored.has(entry.name)) continue;
      walk(path.join(dir, entry.name));
    } else if (entry.name === 'index.mjs') {
      indexFiles.push(path.join(dir, entry.name));
    }
  }
}
for (const area of ['apps', 'packages', 'services', 'tools', 'tests']) walk(path.join(root, area));

const missing = [];
const fakeNumbered = [];
for (const file of indexFiles) {
  const text = fs.readFileSync(file, 'utf8');
  const relFile = path.relative(root, file).replaceAll('\\', '/');
  const matches = [...text.matchAll(/path:\s*['"]([^'"]+)['"]/g)];
  for (const match of matches) {
    const ref = match[1];
    if (/-\d{3}\.(mjs|js|ts|tsx)$/.test(ref)) fakeNumbered.push(`${relFile} -> ${ref}`);
    if ((ref.startsWith('./') || ref.startsWith('../')) && /\.(mjs|js|cjs|json|md)$/.test(ref)) {
      const target = path.resolve(path.dirname(file), ref);
      if (!fs.existsSync(target)) missing.push(`${relFile} -> ${ref}`);
    }
  }
}
if (fakeNumbered.length || missing.length) {
  if (fakeNumbered.length) {
    console.error('fake numbered registry entries found:');
    for (const item of fakeNumbered.slice(0, 20)) console.error(`- ${item}`);
    if (fakeNumbered.length > 20) console.error(`... ${fakeNumbered.length - 20} more`);
  }
  if (missing.length) {
    console.error('registry path references missing files:');
    for (const item of missing.slice(0, 20)) console.error(`- ${item}`);
    if (missing.length > 20) console.error(`... ${missing.length - 20} more`);
  }
  process.exit(1);
}
console.log(`registry integrity ok: ${indexFiles.length} index modules checked`);
