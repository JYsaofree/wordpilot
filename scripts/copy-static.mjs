import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const dist = path.join(root, 'dist');
const staticFiles = [
  'gold-lexicon.json',
  'manifest.json',
  'icon-192.png',
  'icon-512.png',
  'sample-words.txt',
  '.nojekyll',
];

if (!fs.existsSync(dist)) fs.mkdirSync(dist, { recursive: true });
for (const file of staticFiles) {
  const src = path.join(root, file);
  if (!fs.existsSync(src)) continue;
  fs.copyFileSync(src, path.join(dist, file));
}

const assetsDir = path.join(dist, 'assets');
if (fs.existsSync(assetsDir)) {
  for (const file of fs.readdirSync(assetsDir)) {
    if (/^manifest-[\w-]+\.json$/i.test(file)) {
      fs.rmSync(path.join(assetsDir, file));
    }
  }
}
console.log(`copied ${staticFiles.length} static/PWA files to dist`);
