import { isDue, isNew, isMastered, wordQualityScore, todayISO } from '../domain/word-model.js';
import { getCurrentWord } from '../app/app-state.js';
import { escapeHTML } from '../lexicon/text-normalize.js';
import { posMeta } from '../lexicon/pos.js';

const $ = (id) => document.getElementById(id);
const show = (el, value) => el?.classList.toggle('hidden', !value);

export function toast(message){
  document.querySelector('.toast')?.remove();
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = message;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 2600);
}

export function renderStats(state){
  const words = state.words;
  const due = words.filter(isDue).length;
  const fresh = words.filter(isNew).length;
  const mastered = words.filter(isMastered).length;
  $('todayText') && ($('todayText').textContent = todayISO());
  $('totalCount') && ($('totalCount').textContent = words.length);
  $('dueCount') && ($('dueCount').textContent = due);
  $('newCount') && ($('newCount').textContent = fresh);
  $('masteredCount') && ($('masteredCount').textContent = mastered);
  const q = state.progress.queueIds || [];
  $('progressText') && ($('progressText').textContent = `${q.length ? 1 : 0}/${q.length}`);
  $('queueStatusText') && ($('queueStatusText').textContent = `${q.length} 个待复习`);
  $('progressBar') && ($('progressBar').style.width = q.length ? '15%' : '0%');
  const avg = words.length ? Math.round(words.reduce((sum,w)=>sum + wordQualityScore(w),0)/words.length) : 0;
  $('qualityScore') && ($('qualityScore').textContent = `${avg}%`);
  const goldStatus = state.gold?.status?.();
  $('qualityText') && ($('qualityText').textContent = goldStatus?.ready ? `金标词库已加载 ${goldStatus.size} 词` : '金标词库未加载');
  const path = $('learningPath');
  if(path) path.innerHTML = ['导入','复习','专项训练','报告'].map((x,i)=>`<span class="${i===1?'active':''}">${x}</span>`).join('');
}

export function renderReview(state){
  const word = getCurrentWord(state);
  const card = $('card');
  show($('emptyReview'), !word);
  show(card, !!word);
  $('undoLastBtn') && ($('undoLastBtn').disabled = !state.undoStack?.length);
  if(!word) return;
  $('cardWord') && ($('cardWord').textContent = word.word);
  $('cardPhonetic') && ($('cardPhonetic').textContent = state.revealed ? '' : '');
  $('cardStatus') && ($('cardStatus').textContent = isNew(word) ? '新词' : isDue(word) ? '待复习' : '已安排');
  show($('frontPrompt'), !state.revealed);
  show($('answer'), state.revealed);
  if(!state.revealed) return;
  $('answerPhonetic') && ($('answerPhonetic').textContent = word.phonetic || '暂无音标');
  const meanings = word.meanings || [];
  $('meaningList') && ($('meaningList').innerHTML = meanings.map(m => `<li><div class="meaning-head"><span class="pos-tag">${escapeHTML(posMeta(m.partOfSpeech).short)}</span><span class="zh-meaning">${escapeHTML(m.zh || '')}</span></div>${m.definition ? `<small>${escapeHTML(m.definition)}</small>` : ''}<div class="pos-example"><p data-speak="${escapeHTML(m.example?.en || '')}">${escapeHTML(m.example?.en || '')}</p><p class="zh-example">${escapeHTML(m.example?.zh || '')}</p></div></li>`).join(''));
  $('exampleList') && ($('exampleList').innerHTML = (word.usageExamples || []).map(ex => `<li><span class="usage-label">${escapeHTML(ex.label || '用法')}</span><p data-speak="${escapeHTML(ex.en || '')}">${escapeHTML(ex.en || '')}</p><p class="zh-example">${escapeHTML(ex.zh || '')}</p></li>`).join('') || '<li class="hint">暂无更多用法例句。</li>');
  $('synonymBox') && ($('synonymBox').innerHTML = (word.synonyms || []).length ? `<b>近义词：</b>${word.synonyms.map(s=>`<span>${escapeHTML(s)}</span>`).join('')}` : '');
}

export function renderLibrary(state){
  const box = $('wordList');
  if(!box) return;
  const query = ($('searchInput')?.value || '').toLowerCase();
  const filter = $('libraryFilter')?.value || 'all';
  let list = state.words.filter(w => !query || w.word.includes(query));
  if(filter === 'due') list = list.filter(isDue);
  if(filter === 'new') list = list.filter(isNew);
  if(filter === 'mastered') list = list.filter(isMastered);
  if(filter === 'gold') list = list.filter(w => w.sourceQuality === 'gold');
  if(filter === 'weak') list = list.filter(w => Number(w.lapses || 0) > 0);
  box.innerHTML = list.slice(0, state.libraryVisible).map(w => `<article class="word-row" data-id="${w.id}"><div><b>${escapeHTML(w.word)}</b><small>${escapeHTML(w.phonetic || '')}</small><p>${escapeHTML(w.meanings?.[0]?.zh || '')}</p></div><div class="word-actions"><button data-action="speak">🔊</button><button data-action="detail">详情</button><button data-action="delete">删除</button></div></article>`).join('') || '<div class="empty-state">没有匹配的词条</div>';
}

export function openDetail(word, { onSpeak, onEdit } = {}){
  if(!word) return;
  let modal = document.getElementById('wordDetailModal');
  if(!modal){ modal = document.createElement('div'); modal.id = 'wordDetailModal'; modal.className = 'word-detail-modal'; document.body.appendChild(modal); }
  modal.innerHTML = `<div class="word-detail-backdrop" data-close="1"></div><section class="word-detail-card"><button class="word-detail-close" data-close="1">×</button><div class="detail-head"><div><p class="eyebrow">Word Detail</p><h2>${escapeHTML(word.word)}</h2><p class="phonetic">${escapeHTML(word.phonetic || '暂无音标')}</p></div><div class="detail-actions"><button data-edit-word="1" class="round">✎</button><button data-speak-word="1" class="round">🔊</button></div></div><div class="detail-section"><h3>释义与例句</h3>${(word.meanings || []).map(m => `<div class="detail-meaning"><b>${escapeHTML(posMeta(m.partOfSpeech).short)} ${escapeHTML(m.zh || '')}</b><p>${escapeHTML(m.example?.en || '')}</p><p class="zh-example">${escapeHTML(m.example?.zh || '')}</p></div>`).join('')}</div><div class="detail-section"><h3>搭配 / 用法</h3><div class="detail-tags">${(word.collocations || []).map(x=>`<span class="tag">${escapeHTML(x)}</span>`).join('')}</div></div></section>`;
  modal.onclick = event => {
    if(event.target.dataset.close) modal.remove();
    if(event.target.dataset.speakWord) onSpeak?.(word);
    if(event.target.dataset.editWord) onEdit?.(word);
  };
}

export function renderAll(state){ renderStats(state); renderReview(state); renderLibrary(state); }
