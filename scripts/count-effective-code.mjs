import fs from 'node:fs';
import path from 'node:path';

const root = path.dirname(path.dirname(new URL(import.meta.url).pathname));
const sourceRoots = ['apps', 'services', 'packages', 'tools', 'tests', 'src', 'scripts'];
const ignoreDirs = new Set(['node_modules', 'dist', '.git', '.vite', 'coverage']);
const result = {
  files: 0,
  lines: 0,
  realSourceLines: 0,
  testLines: 0,
  scaffoldLines: 0,
  runtimeLines: 0,
  byTop: {}
};
function isCodeFile(file) { return /\.(mjs|js|cjs|ts|tsx|css|html|md)$/.test(file); }
function isScaffold(rel) { return /(^|\/)(generated|fixtures)(\/|$)/.test(rel) || /-\d{3}\.(mjs|js|ts|tsx)$/.test(path.basename(rel)); }
function walk(dir) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    const rel = path.relative(root, p).replaceAll('\\','/');
    if (entry.isDirectory()) {
      if (ignoreDirs.has(entry.name)) continue;
      walk(p);
    } else if (isCodeFile(entry.name)) {
      const lines = fs.readFileSync(p, 'utf8').split(/\r?\n/).length;
      const top = rel.split('/')[0];
      result.files += 1;
      result.lines += lines;
      result.byTop[top] = (result.byTop[top] || 0) + lines;
      if (isScaffold(rel)) result.scaffoldLines += lines;
      else if (rel.startsWith('tests/')) result.testLines += lines;
      else result.realSourceLines += lines;
      if (rel.startsWith('src/') || rel.startsWith('packages/') || rel.startsWith('apps/')) result.runtimeLines += lines;
    }
  }
}
for (const dir of sourceRoots) walk(path.join(root, dir));
console.log(JSON.stringify(result, null, 2));
