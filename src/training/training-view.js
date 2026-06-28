import { readWords, readKV, writeKV } from '../storage/word-store.js';
import { TRAINING_MODES, pickNext, scoreAnswer, updateTrainingStats } from './training-engine.js';

const TRAINING_STATS_KEY='wordpilot.v24.trainingStats';
const $=(s,root=document)=>root.querySelector(s);
const escapeHTML=(s='')=>String(s).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let state={mode:'choice', question:null, words:[], stats:null, last:null};

function renderModes(){
  return `<div class="training-modes">${TRAINING_MODES.map(m=>`<button class="training-mode ${state.mode===m.id?'active':''}" data-training-mode="${m.id}"><b>${m.name}</b><span>${m.desc}</span></button>`).join('')}</div>`;
}

function renderQuestion(){
  const q=state.question;
  if(!q) return '<div class="empty-state"><h3>还没有可训练的单词</h3><p>先导入词库，然后回到这里做专项训练。</p></div>';
  const choiceHTML = q.mode==='choice' ? `<div class="choice-grid">${q.choices.map(c=>`<button data-choice="${escapeHTML(c)}">${escapeHTML(c)}</button>`).join('')}</div>` : `<form id="trainingAnswerForm" class="training-answer"><input id="trainingAnswerInput" autocomplete="off" placeholder="输入英文单词" /><button class="primary">提交</button></form>`;
  const result = state.last ? `<div class="training-result ${state.last.correct?'ok':'bad'}"><b>${state.last.correct?'正确':'再练一次'}</b><span>答案：${escapeHTML(state.last.expected)}${state.last.correct?'':` · 你的答案：${escapeHTML(state.last.actual||'空')}`}</span></div>` : '';
  return `<article class="training-card"><div class="training-card-head"><span class="pill">${TRAINING_MODES.find(m=>m.id===q.mode)?.name||'专项训练'}</span><button class="round" id="trainingWordDetailBtn">i</button></div><h3>${escapeHTML(q.prompt)}</h3><p class="training-sub">${escapeHTML(q.subPrompt||'')}</p>${choiceHTML}${result}<div class="training-example"><b>参考例句</b><p>${escapeHTML(q.example?.en||'')}</p><span>${escapeHTML(q.example?.zh||'')}</span></div><div class="row-actions"><button id="nextTrainingBtn" class="ghost">下一题</button><button id="revealTrainingBtn" class="ghost">显示答案</button></div></article>`;
}

function renderStats(){
  const s=state.stats || {total:0,correct:0,streak:0,modes:{}};
  const acc=s.total?Math.round(s.correct/s.total*100):0;
  return `<div class="training-stats"><div><b>${s.total||0}</b><span>训练题数</span></div><div><b>${acc}%</b><span>正确率</span></div><div><b>${s.streak||0}</b><span>连续正确</span></div><div><b>${Object.keys(s.modes||{}).length}</b><span>已练模式</span></div></div>`;
}

function render(){
  const root=$('#trainingApp'); if(!root) return;
  root.innerHTML = `${renderStats()}${renderModes()}${renderQuestion()}`;
  bindInner();
}

async function nextQuestion(){
  state.words = await readWords();
  state.question = pickNext(state.words, state.mode);
  state.last=null;
  render();
}

async function submitAnswer(value){
  if(!state.question) return;
  const result=scoreAnswer(state.question, value);
  state.last=result;
  state.stats=updateTrainingStats(state.stats, state.mode, result);
  await writeKV(TRAINING_STATS_KEY,state.stats);
  render();
}

function bindInner(){
  document.querySelectorAll('[data-training-mode]').forEach(btn=>btn.onclick=async()=>{ state.mode=btn.dataset.trainingMode; await nextQuestion(); });
  document.querySelectorAll('[data-choice]').forEach(btn=>btn.onclick=()=>submitAnswer(btn.dataset.choice));
  $('#trainingAnswerForm')?.addEventListener('submit', e=>{ e.preventDefault(); submitAnswer($('#trainingAnswerInput')?.value||''); });
  $('#nextTrainingBtn') && ($('#nextTrainingBtn').onclick=nextQuestion);
  $('#revealTrainingBtn') && ($('#revealTrainingBtn').onclick=()=>submitAnswer(state.question?.answer||''));
  $('#trainingWordDetailBtn') && ($('#trainingWordDetailBtn').onclick=()=>alert(`答案：${state.question?.answer||''}`));
}

export async function bootTrainingView(){
  const root=$('#trainingApp'); if(!root) return;
  state.stats=await readKV(TRAINING_STATS_KEY,{total:0,correct:0,streak:0,modes:{}});
  await nextQuestion();
  $('#refreshTrainingBtn') && ($('#refreshTrainingBtn').onclick=nextQuestion);
  $('#trainingSpeakBtn') && ($('#trainingSpeakBtn').onclick=()=>{
    const word=state.question?.answer;
    if(word && 'speechSynthesis' in window){
      try{ speechSynthesis.cancel(); }catch(e){}
      const u=new SpeechSynthesisUtterance(word); u.lang='en-US'; speechSynthesis.speak(u);
    }
  });
}
