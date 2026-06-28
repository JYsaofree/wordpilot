import fs from 'node:fs';
import path from 'node:path';

const roots = ['apps', 'services', 'packages', 'tools', 'tests'];
const numbered = [];
const generatedHints = [];
let all = 0;
function walk(item) {
  if (!fs.existsSync(item)) return;
  const stat = fs.statSync(item);
  if (stat.isDirectory()) {
    for (const child of fs.readdirSync(item)) walk(path.join(item, child));
  } else if (/\.(mjs|js|ts|tsx)$/.test(item)) {
    all += 1;
    const rel = item.replaceAll('\\', '/');
    if (/-\d{3}\.(mjs|js|ts|tsx)$/.test(path.basename(rel))) numbered.push(rel);
    if (/(^|\/)(generated|fixtures)(\/|$)/.test(rel)) generatedHints.push(rel);
  }
}
for (const root of roots) walk(root);
if (numbered.length) {
  console.error('numbered generated modules are not allowed in v30 release quality gate:');
  for (const file of numbered.slice(0, 20)) console.error(`- ${file}`);
  if (numbered.length > 20) console.error(`... ${numbered.length - 20} more`);
  process.exit(1);
}
const ratio = all ? generatedHints.length / all : 0;
if (ratio > 0.08) {
  console.error(`generated fixture ratio too high: ${(ratio * 100).toFixed(1)}%`);
  process.exit(1);
}
console.log(`generated bloat guard ok: 0 numbered modules, ${generatedHints.length}/${all} generated fixture files`);
