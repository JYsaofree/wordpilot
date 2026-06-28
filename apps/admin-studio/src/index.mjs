import { auditLexicon, auditWordRecord } from '../../../packages/lexicon/src/index.mjs';
import { createRelease, diffReleases } from '../../../services/content-api/src/index.mjs';

export function createAdminState(words = [], options = {}) {
  return {
    words,
    selectedWord: options.selectedWord || words[0]?.word || null,
    filters: { status: options.status || 'all', query: options.query || '', sort: options.sort || 'word' },
    releases: [],
    previousReleaseWords: options.previousReleaseWords || []
  };
}

export function filterWords(state) {
  const query = state.filters.query.toLowerCase();
  const list = state.words.filter(word => {
    if (query && !word.word.toLowerCase().includes(query)) return false;
    const audit = auditWordRecord(word);
    if (state.filters.status === 'blocked') return !audit.ok;
    if (state.filters.status === 'ready') return audit.ok;
    return true;
  });
  return list.sort((a,b) => {
    if (state.filters.sort === 'score') return auditWordRecord(a).score - auditWordRecord(b).score;
    return String(a.word).localeCompare(String(b.word));
  });
}

export function auditDashboard(words = []) { return auditLexicon(words); }

export function selectEntry(state, word) {
  state.selectedWord = word;
  return state.words.find(item => item.word === word) || null;
}

export function entryDetail(state) {
  return state.words.find(item => item.word === state.selectedWord) || state.words[0] || null;
}


export function updateEntry(state, word, patch = {}) {
  const index = state.words.findIndex(item => item.word === word);
  if (index < 0) throw new Error(`entry not found: ${word}`);
  const current = state.words[index];
  const updated = { ...current, ...patch, word: current.word, updatedAt: new Date().toISOString(), review: { ...(current.review || {}), ...(patch.review || {}), adminEditedAt: new Date().toISOString() } };
  state.words[index] = updated;
  state.selectedWord = updated.word;
  return updated;
}

export function importEntries(state, entries = []) {
  const map = new Map(state.words.map(word => [word.word, word]));
  for (const entry of entries) if (entry?.word) map.set(entry.word, { ...map.get(entry.word), ...entry, updatedAt: new Date().toISOString() });
  state.words = [...map.values()].sort((a,b) => String(a.word).localeCompare(String(b.word)));
  return state.words;
}

export function exportRevisedLexicon(state) {
  return Object.fromEntries(state.words.map(word => [word.word, word]));
}

export function prepareRelease(state, id = `release_${Date.now()}`) {
  const release = createRelease({ id, words: state.words, previous: state.previousReleaseWords, notes: 'Prepared from admin studio' });
  state.releases.push(release);
  return release;
}

export function createReleaseDiff(state) { return diffReleases(state.previousReleaseWords, state.words); }

export function exportAuditJson(state) { return { generatedAt: new Date().toISOString(), dashboard: auditDashboard(state.words), entries: state.words.map(word => ({ word: word.word, ...auditWordRecord(word) })) }; }
export function exportReleaseJson(state, id = `admin_${Date.now()}`) { return prepareRelease(state, id); }

export function renderAdminHtml(state) {
  const dashboard = auditDashboard(state.words);
  const rows = filterWords(state).map(word => {
    const audit = auditWordRecord(word);
    const badge = audit.ok ? 'ready' : 'blocked';
    return `<tr data-word="${escapeHtml(word.word)}"><td><button class="link" data-select="${escapeHtml(word.word)}">${escapeHtml(word.word)}</button></td><td>${escapeHtml(word.phonetic || '')}</td><td><span class="badge ${badge}">${badge}</span></td><td>${audit.score}</td><td>${audit.issues.map(i => escapeHtml(i.code)).join(', ') || '—'}</td></tr>`;
  }).join('');
  const diff = createReleaseDiff(state);
  const detail = entryDetail(state);
  const audit = detail ? auditWordRecord(detail) : null;
  const release = createRelease({ id: 'preview-v37', words: state.words, previous: state.previousReleaseWords, notes: 'Preview release' });
  return `<!doctype html><html><head><meta charset="utf-8"><title>WordPilot Admin Studio v37</title><style>${adminCss()}</style></head><body><main><header><p class="eyebrow">WordPilot v37 Admin Studio</p><h1>词库审核与发布中心</h1><p>本地静态后台：质量看板、词条详情、审计问题、release diff、JSON 导出、本地修订与重新审计。</p></header><section class="cards" id="dashboard"><div class="card"><b>${dashboard.total}</b><span>Total</span></div><div class="card good"><b>${dashboard.ok}</b><span>Ready</span></div><div class="card bad"><b>${dashboard.blocked}</b><span>Blocked</span></div><div class="card"><b>${dashboard.averageScore}</b><span>Average score</span></div></section><nav class="tabs"><a href="#entries">Entry List</a><a href="#detail">Entry Detail</a><a href="#issues">Audit Issues</a><a href="#release">Release</a><a href="#edit">Edit</a><a href="#exports">Export</a></nav><section class="panel" id="entries"><h2>Entry List</h2><div class="toolbar"><input id="search" placeholder="Search word" oninput="filterRows(this.value)"><select onchange="filterStatus(this.value)"><option value="all">All</option><option value="ready">Ready</option><option value="blocked">Blocked</option></select></div><table><thead><tr><th>Word</th><th>IPA</th><th>Status</th><th>Score</th><th>Issues</th></tr></thead><tbody>${rows}</tbody></table></section><section class="panel grid" id="detail"><div><h2>Entry Detail</h2>${detail ? renderDetail(detail, audit) : '<p>No entry</p>'}</div><div><h2>Audit Issues</h2><ul>${dashboard.issues.slice(0,80).map(i=>`<li><b>${escapeHtml(i.word||'')}</b> ${escapeHtml(i.severity)} · ${escapeHtml(i.code)} · ${escapeHtml(i.message)}</li>`).join('') || '<li>No blocking issues.</li>'}</ul></div></section><section class="panel" id="release"><h2>Release</h2><p>Status: <span class="badge ${release.status}">${release.status}</span></p><p>Added ${diff.added.length}, removed ${diff.removed.length}, changed ${diff.changed.length}</p><pre>${escapeHtml(JSON.stringify({ id: release.id, status: release.status, wordCount: release.wordCount, artifacts: release.artifacts }, null, 2))}</pre></section><section class="panel" id="edit"><h2>Edit / Local Revision</h2><p>可在本地临时修改当前词条，或粘贴修订后的 JSON 重新导出。静态版不会自动覆盖源文件；服务端模式可用 API 保存。</p><textarea id="entry-editor">${detail ? escapeHtml(JSON.stringify(detail, null, 2)) : '{}'}</textarea><div class="toolbar"><button onclick="applyLocalEdit()">Apply local edit</button><button onclick="downloadRevisedLexicon()">Download revised lexicon</button></div><p id="edit-status"></p></section><section class="panel" id="exports"><h2>Export</h2><p><a download="wordpilot-audit-v37.json" href="data:application/json,${encodeURIComponent(JSON.stringify(exportAuditJson(state)))}">Download audit JSON</a></p><p><a download="wordpilot-release-v37.json" href="data:application/json,${encodeURIComponent(JSON.stringify(release))}">Download release JSON</a></p></section></main><script id="wordpilot-admin-data" type="application/json">${safeScriptJson({ words: state.words, selectedWord: detail?.word || null })}</script><script>${adminClientScript()}</script></body></html>`;
}

function renderDetail(word, audit) {
  const meanings = (word.meanings || []).map(m => `<li><b>${escapeHtml(m.partOfSpeech)}</b> ${escapeHtml(m.zh)}<br><span>${escapeHtml(m.example?.en||'')}</span><br><small>${escapeHtml(m.example?.zh||'')}</small></li>`).join('');
  return `<article class="detail-card"><h3>${escapeHtml(word.word)}</h3><p>${escapeHtml(word.phonetic || 'no phonetic')}</p><p><span class="badge ${audit.ok?'ready':'blocked'}">${audit.ok?'ready':'blocked'}</span> score ${audit.score}</p><h4>Meanings</h4><ol>${meanings}</ol><h4>Collocations</h4><p>${(word.collocations||[]).map(escapeHtml).join(' · ') || '—'}</p><h4>Synonyms / Antonyms / Family</h4><p>${(word.synonyms||[]).map(escapeHtml).join(', ') || '—'} / ${(word.antonyms||[]).map(escapeHtml).join(', ') || '—'} / ${(word.wordFamily||[]).map(escapeHtml).join(', ') || '—'}</p></article>`;
}

function adminCss(){ return `body{font-family:Inter,system-ui,sans-serif;margin:0;background:#f8fafc;color:#0f172a}main{max-width:1180px;margin:auto;padding:28px}.eyebrow{text-transform:uppercase;letter-spacing:.12em;color:#64748b}.cards{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin:18px 0}.card{background:white;border:1px solid #e2e8f0;border-radius:18px;padding:18px}.card b{display:block;font-size:28px}.good{border-color:#86efac}.bad{border-color:#fecaca}.tabs{display:flex;gap:10px;flex-wrap:wrap;margin:20px 0}.tabs a,.link{border:0;background:#eef2ff;color:#3730a3;border-radius:999px;padding:8px 12px;text-decoration:none;cursor:pointer}.panel{background:white;border:1px solid #e2e8f0;border-radius:22px;padding:18px;margin:16px 0}.grid{display:grid;grid-template-columns:1fr 1fr;gap:18px}.toolbar{display:flex;gap:8px;margin-bottom:12px}input,select,textarea{padding:10px;border:1px solid #cbd5e1;border-radius:12px}textarea{width:100%;min-height:260px;font-family:ui-monospace,Menlo,monospace}button{border:0;background:#3730a3;color:white;border-radius:999px;padding:9px 14px;cursor:pointer}table{width:100%;border-collapse:collapse}td,th{padding:10px;border-bottom:1px solid #e2e8f0;text-align:left}.badge{border-radius:999px;padding:4px 8px;background:#e2e8f0}.badge.ready{background:#dcfce7;color:#166534}.badge.blocked{background:#fee2e2;color:#991b1b}pre{white-space:pre-wrap;background:#0f172a;color:#e2e8f0;border-radius:16px;padding:12px}.detail-card li{margin-bottom:10px}@media(max-width:760px){.cards,.grid{grid-template-columns:1fr}}`; }
function adminClientScript(){ return `const adminData=JSON.parse(document.getElementById('wordpilot-admin-data').textContent);function filterRows(q){q=q.toLowerCase();document.querySelectorAll('tbody tr').forEach(r=>{r.hidden=q&&!r.dataset.word.includes(q)})}function filterStatus(s){document.querySelectorAll('tbody tr').forEach(r=>{let b=r.querySelector('.badge');r.hidden=s!=='all'&&!b.classList.contains(s)})}function applyLocalEdit(){try{const patch=JSON.parse(document.getElementById('entry-editor').value);const i=adminData.words.findIndex(w=>w.word===patch.word);if(i<0)throw new Error('entry word must match an existing word');adminData.words[i]={...adminData.words[i],...patch,updatedAt:new Date().toISOString(),review:{...(adminData.words[i].review||{}),...(patch.review||{}),adminEditedAt:new Date().toISOString()}};document.getElementById('edit-status').textContent='Local revision applied. Download revised lexicon to persist it.'}catch(e){document.getElementById('edit-status').textContent='Invalid JSON: '+e.message}}function downloadRevisedLexicon(){const obj=Object.fromEntries(adminData.words.map(w=>[w.word,w]));const url=URL.createObjectURL(new Blob([JSON.stringify(obj,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='wordpilot-revised-lexicon-v37.json';a.click();URL.revokeObjectURL(url)}`; }
function safeScriptJson(value) { return JSON.stringify(value).replace(/<\/script/gi, '<\\/script'); }
function escapeHtml(value = '') { return String(value).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch])); }

if (import.meta.url === `file://${process.argv[1]}`) console.log(renderAdminHtml(createAdminState([])));
