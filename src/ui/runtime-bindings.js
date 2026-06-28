import { buildNormalQueue, buildSprintTarget } from '../srs/queue-builder.js';
import { gradeWordSM2 } from '../srs/sm2.js';
import { startSprint, gradeSprint } from '../srs/sprint-engine.js';
import { setCurrentFromQueue, getCurrentWord, replaceWord, pushUndo, restoreUndo, findWordById } from '../app/app-state.js';
import { importWordsIntoState, repairWordsWithGold } from '../import/runtime-import.js';
import { readSettingsFromForm, writeSettingsToForm } from '../settings/runtime-settings.js';
import { exportBackup, readBackupFile, downloadJSON } from '../backup/backup-service.js';
import { recognizeWordsFromImage } from '../ocr/ocr-service.js';
import { speakText, speakWord } from '../speech/runtime-speech.js';
import { renderAll, renderReview, renderLibrary, openDetail, toast } from './runtime-renderers.js';
import { writeWords, writeKV } from '../storage/word-store.js';
import { analyzePersonalHealth, repairPersonalState, createEmergencyBackupPayload } from '../personal/personal-doctor.js';
import { createProgress } from '../domain/session-model.js';

const $ = (id) => document.getElementById(id);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];

export function buildQueue(state, force = false){
  if(force || !(state.progress.queueIds || []).length){
    state.progress.queueIds = buildNormalQueue(state.words, state.settings);
  }
  setCurrentFromQueue(state);
}

export async function persistState(state){
  await writeWords(state.words);
  await writeKV('wordpilot.v2.progress', { ...state.progress, currentId:state.currentId, undoStack:[] });
  await writeKV('wordpilot.v2.settings', state.settings);
}


function updatePersonalHealthPanel(state){
  const report = analyzePersonalHealth(state);
  const text = $('personalHealthText');
  const list = $('personalHealthList');
  const plan = $('dailyPlanText');
  if(text) text.textContent = report.summary;
  if(list){
    list.innerHTML = report.issues.length
      ? report.issues.map(issue => `<div class="health-item ${issue.severity}"><b>${issue.code}</b><span>${issue.message}</span></div>`).join('')
      : '<div class="health-item ok"><b>OK</b><span>没有发现需要立刻处理的问题。</span></div>';
  }
  if(plan){
    const target = report.metrics.dailyReviewTarget;
    const today = Math.min(report.metrics.due, target);
    const newBudget = Math.max(0, target - today);
    plan.textContent = `今日建议：先复习 ${today} 个到期词${newBudget ? `，再补 ${Math.min(report.metrics.newWords, newBudget)} 个新词` : ''}。`;
  }
  return report;
}

async function runPersonalRepair(state){
  const result = repairPersonalState(state);
  await persistState(state);
  renderAll(state);
  updatePersonalHealthPanel(state);
  toast(`安全修复完成：去重 ${result.removedDuplicates} 个，清理失效队列 ${result.removedOrphans} 个。`);
}

async function exportEmergencyBackup(state){
  const payload = createEmergencyBackupPayload(state);
  state.settings.lastBackupAt = new Date().toISOString();
  await persistState(state);
  downloadJSON(payload, `wordpilot-v37-emergency-${payload.health.metrics.date}.json`);
  updatePersonalHealthPanel(state);
  toast('已导出个人急救包，并记录备份时间');
}

async function gradeCurrent(state, quality){
  const word = getCurrentWord(state);
  if(!word) return;
  pushUndo(state);
  const graded = gradeWordSM2(word, Number(quality));
  replaceWord(state, graded);
  if(state.progress.sprint?.active){
    state.progress.sprint = gradeSprint(state.progress.sprint, word.id, quality);
    state.progress.queueIds = state.progress.sprint.queueIds || [];
  }else{
    state.progress.queueIds = (state.progress.queueIds || []).filter(id => id !== word.id);
    if(Number(quality) < 4) state.progress.queueIds.splice(Math.min(3, state.progress.queueIds.length), 0, word.id);
  }
  setCurrentFromQueue(state);
  await persistState(state);
  renderAll(state);
  if(getCurrentWord(state) && state.settings.autoSpeakNext) speakWord(state.speech, getCurrentWord(state));
}

function switchTab(tab, state){
  $$('.tabs button').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
  $$('.tab-section').forEach(section => section.classList.toggle('active', section.id === tab));
  if(tab === 'library') renderLibrary(state);
}

async function saveSettings(state){
  state.settings = { ...state.settings, ...readSettingsFromForm() };
  state.speech.rate = state.settings.speechRate;
  state.speech.remote = state.settings.remoteTTS;
  await persistState(state);
  writeSettingsToForm(state.settings);
  updatePersonalHealthPanel(state);
  toast('设置已保存');
}

async function restoreBackup(state){
  try{
    const data = await readBackupFile($('backupFile')?.files?.[0]);
    state.words = data.words || [];
    state.settings = { ...state.settings, ...(data.settings || {}) };
    state.progress = { ...createProgress(), ...(data.progress || {}) };
    state.currentId = state.progress.currentId || null;
    await persistState(state);
    writeSettingsToForm(state.settings);
    renderAll(state);
    toast('备份已恢复');
  }catch(error){ toast(error.message || '备份恢复失败'); }
}

async function handleImport(state){
  const log = $('importLog');
  try{
    const result = await importWordsIntoState(state, $('wordInput')?.value || '');
    await persistState(state);
    buildQueue(state, true);
    renderAll(state);
    if(log) log.textContent = `新增 ${result.added.length} 个词，跳过 ${result.skipped.length} 个重复词。`;
    toast(`已导入 ${result.added.length} 个词`);
  }catch(error){ if(log) log.textContent = error.message; toast('导入失败'); }
}

async function handleOCR(state){
  const file = $('imageInput')?.files?.[0];
  if(!file){ toast('请先选择图片'); return; }
  $('ocrLog') && ($('ocrLog').textContent = '正在识别...');
  try{
    state.ocrWords = await recognizeWordsFromImage(file, msg => {
      const pct = Math.round((msg?.progress || 0) * 100);
      $('ocrProgressBar') && ($('ocrProgressBar').style.width = `${Math.max(2, pct)}%`);
      if(msg?.status && $('ocrLog')) $('ocrLog').textContent = `${msg.status} ${pct}%`;
    });
    $('ocrLog') && ($('ocrLog').textContent = `识别出 ${state.ocrWords.length} 个候选词。`);
    $('ocrFixLog') && ($('ocrFixLog').textContent = state.ocrWords.filter(x=>x.fixed).map(x=>`${x.raw}→${x.word}`).join('，'));
    $('ocrChips') && ($('ocrChips').innerHTML = state.ocrWords.map(x=>`<span class="chip" data-word="${x.word}">${x.word}</span>`).join(''));
    $('appendOcrBtn') && ($('appendOcrBtn').disabled = !state.ocrWords.length);
  }catch(error){ $('ocrLog') && ($('ocrLog').textContent = error.message || 'OCR 失败'); }
}

export function bindRuntimeEvents(state){
  $$('.tabs button').forEach(button => button.onclick = () => switchTab(button.dataset.tab, state));
  $('startBtn') && ($('startBtn').onclick = async () => { buildQueue(state, true); await persistState(state); renderAll(state); });
  $('rebuildQueueBtn') && ($('rebuildQueueBtn').onclick = async () => { buildQueue(state, true); await persistState(state); renderAll(state); });
  $('revealBtn') && ($('revealBtn').onclick = () => { state.revealed = true; renderReview(state); if(state.settings.autoSpeak) speakWord(state.speech, getCurrentWord(state)); });
  $('speakBtn') && ($('speakBtn').onclick = () => speakWord(state.speech, getCurrentWord(state)));
  $('cardDetailBtn') && ($('cardDetailBtn').onclick = () => openDetail(getCurrentWord(state), { onSpeak:w => speakWord(state.speech,w) }));
  $$('.quality-actions button').forEach(button => button.onclick = () => gradeCurrent(state, button.dataset.quality));
  $('undoLastBtn') && ($('undoLastBtn').onclick = async () => { if(restoreUndo(state)){ await persistState(state); renderAll(state); toast('已回到上一个卡片'); } });
  $('startSprintBtn') && ($('startSprintBtn').onclick = async () => { const ids = buildSprintTarget(state.words, state.settings.sprintTarget); state.progress.sprint = startSprint(ids, state.settings.sprintGroupSize); state.progress.queueIds = state.progress.sprint.queueIds; setCurrentFromQueue(state); await persistState(state); renderAll(state); toast('已开始一日速背'); });
  $('exitSprintBtn') && ($('exitSprintBtn').onclick = async () => { state.progress.sprint = null; buildQueue(state, true); await persistState(state); renderAll(state); });
  $('answer')?.addEventListener('click', event => { const target = event.target.closest('[data-speak]'); if(target) speakText(state.speech, target.dataset.speak || target.textContent); });
  $('importBtn') && ($('importBtn').onclick = () => handleImport(state));
  $('clearInputBtn') && ($('clearInputBtn').onclick = () => { $('wordInput').value = ''; $('importLog').textContent = ''; });
  $('batchEnrichBtn') && ($('batchEnrichBtn').onclick = async () => { const result = repairWordsWithGold(state); await persistState(state); renderAll(state); toast(`已用金标词库修复 ${result.changed} 个词`); });
  $('imageInput') && ($('imageInput').onchange = event => { const file = event.target.files?.[0]; if(file && $('imagePreview')){ $('imagePreview').src = URL.createObjectURL(file); $('imagePreview').classList.remove('hidden'); } });
  $('ocrBtn') && ($('ocrBtn').onclick = () => handleOCR(state));
  $('appendOcrBtn') && ($('appendOcrBtn').onclick = () => { $('wordInput').value += ($('wordInput').value ? '\n' : '') + state.ocrWords.map(x=>x.word).join('\n'); switchTab('import', state); });
  $('libraryFilter') && ($('libraryFilter').onchange = () => renderLibrary(state));
  $('searchInput') && ($('searchInput').oninput = () => renderLibrary(state));
  $('repairAllBtn') && ($('repairAllBtn').onclick = async () => { const result = repairWordsWithGold(state); await persistState(state); renderAll(state); toast(`已修复 ${result.changed} 个金标词`); });
  $('wordList')?.addEventListener('click', async event => { const row = event.target.closest('.word-row'); if(!row) return; const word = findWordById(state, row.dataset.id); const action = event.target.dataset.action; if(action === 'delete'){ state.words = state.words.filter(w => w.id !== row.dataset.id); await persistState(state); renderAll(state); return; } if(action === 'speak') speakWord(state.speech, word); else openDetail(word, { onSpeak:w => speakWord(state.speech,w) }); });
  $('saveSettingsBtn') && ($('saveSettingsBtn').onclick = () => saveSettings(state));
  $('speechRate') && ($('speechRate').oninput = () => $('speechRateText').textContent = `${$('speechRate').value}x`);
  $('resetProgressBtn') && ($('resetProgressBtn').onclick = async () => { state.progress = createProgress(); state.currentId = null; await persistState(state); renderAll(state); toast('学习位置已重置'); });
  $('exportBtn') && ($('exportBtn').onclick = async () => { state.settings.lastBackupAt = new Date().toISOString(); await persistState(state); exportBackup(state); updatePersonalHealthPanel(state); toast('已导出备份，并记录备份时间'); });
  $('importBackupBtn') && ($('importBackupBtn').onclick = () => restoreBackup(state));
  $('wipeBtn') && ($('wipeBtn').onclick = async () => { if(confirm('确认清空本地所有单词和进度？')){ state.words = []; state.progress = createProgress(); state.currentId = null; await persistState(state); renderAll(state); } });
  $('runHealthCheckBtn') && ($('runHealthCheckBtn').onclick = () => { updatePersonalHealthPanel(state); toast('个人数据体检已完成'); });
  $('repairHealthBtn') && ($('repairHealthBtn').onclick = () => runPersonalRepair(state));
  $('emergencyBackupBtn') && ($('emergencyBackupBtn').onclick = () => exportEmergencyBackup(state));
  updatePersonalHealthPanel(state);
  document.addEventListener('keydown', event => { if(['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName)) return; if(event.code === 'Space'){ event.preventDefault(); state.revealed ? gradeCurrent(state, 4) : (state.revealed = true, renderReview(state)); } if(['1','2','3','4'].includes(event.key)) gradeCurrent(state, ({1:1,2:3,3:4,4:5})[event.key]); });
}
