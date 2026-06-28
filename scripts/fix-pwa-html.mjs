import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const dist = path.join(root, 'dist');
const indexPath = path.join(dist, 'index.html');
const assetsDir = path.join(dist, 'assets');

if (!fs.existsSync(indexPath)) {
  console.error('dist/index.html missing; run vite build first.');
  process.exit(1);
}

let html = fs.readFileSync(indexPath, 'utf8');
html = html.replace(/<link\s+rel=["']manifest["'][^>]*href=["'][^"']*assets\/manifest-[^"']+\.json["'][^>]*>/i, '<link rel="manifest" href="./manifest.json" />');
html = html.replace(/<link\s+href=["'][^"']*assets\/manifest-[^"']+\.json["'][^>]*rel=["']manifest["'][^>]*>/i, '<link rel="manifest" href="./manifest.json" />');
if (!/rel=["']manifest["'][^>]+href=["']\.\/manifest\.json["']|href=["']\.\/manifest\.json["'][^>]+rel=["']manifest["']/.test(html)) {
  html = html.replace('</head>', '  <link rel="manifest" href="./manifest.json" />\n</head>');
}
fs.writeFileSync(indexPath, html, 'utf8');

if (fs.existsSync(assetsDir)) {
  for (const file of fs.readdirSync(assetsDir)) {
    if (/^manifest-[\w-]+\.json$/i.test(file)) fs.rmSync(path.join(assetsDir, file));
  }
}
console.log('fixed PWA manifest link in dist/index.html');
