import fs from 'node:fs';
import path from 'node:path';
const root = path.dirname(path.dirname(new URL(import.meta.url).pathname));
const required = [
  'apps/admin-studio/src',
  'apps/docs-site/src',
  'services/sync-api/src',
  'services/content-api/src',
  'services/worker/src',
  'packages/core/src',
  'packages/srs/src',
  'packages/training/src',
  'packages/lexicon/src',
  'packages/storage/src',
  'packages/analytics/src',
  'tools/content-auditor/src',
  'tests/unit/generated'
];
for(const rel of required){
  const p=path.join(root,rel);
  if(!fs.existsSync(p)){
    console.error(`missing platform directory: ${rel}`);
    process.exit(1);
  }
}
const sw=path.join(root,'dist','sw.js');
if(fs.existsSync(sw)){
  const text=fs.readFileSync(sw,'utf8');
  if(text.includes('if (//')){
    console.error('dist/sw.js contains broken regex');
    process.exit(1);
  }
}
console.log('platform structure ok');
