import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const dist = path.join(root, 'dist');
const errors = [];
const warn = [];

function exists(rel) {
  return fs.existsSync(path.join(dist, rel.replace(/^\.\//, '')));
}
function fail(msg) { errors.push(msg); }

function nodeCheck(rel) {
  const target = path.join(dist, rel.replace(/^\.\//, ''));
  const result = spawnSync(process.execPath, ['--check', target], { encoding: 'utf8' });
  if (result.status !== 0) fail(`${rel} has JavaScript syntax error: ${(result.stderr || result.stdout || '').split('\n')[0]}`);
}

function relTarget(url) {
  if (!url || /^(https?:|data:|mailto:|tel:|#)/i.test(url)) return null;
  return url.replace(/^\.\//, '').replace(/^\//, '').split(/[?#]/)[0];
}

const required = ['index.html', 'gold-lexicon.json', 'manifest.json', 'sw.js', 'icon-192.png', 'icon-512.png', '.nojekyll'];
for (const file of required) if (!exists(file)) fail(`dist missing required file: ${file}`);

const indexPath = path.join(dist, 'index.html');
if (fs.existsSync(indexPath)) {
  const html = fs.readFileSync(indexPath, 'utf8');
  if (/assets\/manifest-[^"']+\.json/.test(html)) {
    fail('index.html links to a hashed assets/manifest-*.json; PWA manifest must stay at ./manifest.json so icon paths resolve correctly.');
  }
  if (!/rel=["']manifest["'][^>]+href=["']\.\/manifest\.json["']|href=["']\.\/manifest\.json["'][^>]+rel=["']manifest["']/.test(html)) {
    fail('index.html must link rel="manifest" to ./manifest.json after build.');
  }
  const refs = [...html.matchAll(/(?:src|href)=["']([^"']+)["']/g)].map(m => relTarget(m[1])).filter(Boolean);
  for (const ref of refs) {
    if (ref === 'manifest.json' || ref.startsWith('assets/') || ref.endsWith('.png') || ref.endsWith('.css') || ref.endsWith('.js')) {
      if (!exists(ref)) fail(`index.html references missing file: ${ref}`);
    }
  }
}

const manifestPath = path.join(dist, 'manifest.json');
if (fs.existsSync(manifestPath)) {
  try {
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    for (const icon of manifest.icons || []) {
      const target = relTarget(icon.src);
      if (target && !exists(target)) fail(`manifest icon missing: ${icon.src}`);
    }
    if (!manifest.start_url) fail('manifest missing start_url');
    if (manifest.display !== 'standalone') warn.push('manifest display is not standalone');
  } catch (err) {
    fail(`manifest.json is not valid JSON: ${err.message}`);
  }
}

const swPath = path.join(dist, 'sw.js');
if (fs.existsSync(swPath)) {
  nodeCheck('sw.js');
  const sw = fs.readFileSync(swPath, 'utf8');
  if (/src\//.test(sw)) fail('dist/sw.js still references src/ development modules.');
  if (/styles\.css/.test(sw) && !exists('styles.css')) fail('dist/sw.js references styles.css but dist uses hashed CSS assets.');
  const listMatch = sw.match(/const\s+PRECACHE_URLS\s*=\s*(\[[\s\S]*?\]);/);
  if (!listMatch) fail('dist/sw.js missing PRECACHE_URLS list.');
  else {
    try {
      const urls = JSON.parse(listMatch[1]);
      if (!urls.includes('./index.html')) fail('PRECACHE_URLS missing ./index.html');
      if (!urls.some(u => /^\.\/assets\/.*\.js$/.test(u))) fail('PRECACHE_URLS missing built JS asset.');
      if (!urls.some(u => /^\.\/assets\/.*\.css$/.test(u))) fail('PRECACHE_URLS missing built CSS asset.');
      for (const url of urls) {
        if (url === './') continue;
        const target = relTarget(url);
        if (target && !exists(target)) fail(`PRECACHE_URLS references missing file: ${url}`);
      }
    } catch (err) {
      fail(`cannot parse PRECACHE_URLS: ${err.message}`);
    }
  }
}

const assetsDir = path.join(dist, 'assets');
if (fs.existsSync(assetsDir)) {
  for (const file of fs.readdirSync(assetsDir)) {
    if (/^manifest-[\w-]+\.json$/i.test(file)) fail(`hashed manifest artifact should not exist in dist/assets: ${file}`);
    if (/\.js$/i.test(file)) nodeCheck(`assets/${file}`);
  }
}

if (errors.length) {
  console.error('dist/PWA check failed:');
  for (const err of errors) console.error(`- ${err}`);
  process.exit(1);
}
if (warn.length) {
  console.warn('dist/PWA warnings:');
  for (const item of warn) console.warn(`- ${item}`);
}
console.log(`dist/PWA check passed: ${required.length} required files, manifest icons, index refs, and precache urls verified`);
