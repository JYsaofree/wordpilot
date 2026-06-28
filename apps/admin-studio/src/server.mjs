import http from 'node:http';
import fs from 'node:fs/promises';
import { createAdminState, renderAdminHtml, prepareRelease, auditDashboard, updateEntry, exportRevisedLexicon } from './index.mjs';

const port = Number(process.env.PORT || process.env.ADMIN_PORT || 4176);
const lexiconFile = process.env.WORDPILOT_LEXICON || 'gold-lexicon.json';

async function loadLexiconObject() {
  return JSON.parse(await fs.readFile(lexiconFile, 'utf8'));
}
async function loadWords() {
  const json = await loadLexiconObject();
  return Array.isArray(json) ? json : Object.values(json);
}
async function saveWords(words) {
  const payload = Object.fromEntries(words.map(word => [word.word, word]));
  await fs.writeFile(lexiconFile, JSON.stringify(payload, null, 2));
  return payload;
}
async function readJson(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  return chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {};
}

http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    const words = await loadWords();
    const state = createAdminState(words);
    if (req.method === 'GET' && url.pathname === '/api/audit') {
      res.setHeader('content-type', 'application/json; charset=utf-8');
      return res.end(JSON.stringify({ dashboard: auditDashboard(words) }));
    }
    if (req.method === 'GET' && url.pathname === '/api/release') {
      res.setHeader('content-type', 'application/json; charset=utf-8');
      return res.end(JSON.stringify(prepareRelease(state, `admin_${Date.now()}`)));
    }
    if (req.method === 'GET' && url.pathname === '/api/lexicon') {
      res.setHeader('content-type', 'application/json; charset=utf-8');
      return res.end(JSON.stringify(exportRevisedLexicon(state)));
    }
    if (req.method === 'POST' && url.pathname.startsWith('/api/entries/')) {
      const word = decodeURIComponent(url.pathname.split('/').pop());
      const updated = updateEntry(state, word, await readJson(req));
      await saveWords(state.words);
      res.setHeader('content-type', 'application/json; charset=utf-8');
      return res.end(JSON.stringify({ ok: true, updated }));
    }
    res.setHeader('content-type', 'text/html; charset=utf-8');
    return res.end(renderAdminHtml(state));
  } catch (err) {
    res.statusCode = err.message?.includes('not found') ? 404 : 500;
    res.setHeader('content-type', 'application/json; charset=utf-8');
    res.end(JSON.stringify({ error: err.message }));
  }
}).listen(port, () => console.log(`WordPilot admin-studio listening on http://localhost:${port}`));
