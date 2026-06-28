import { readWords, readProgress, readKV } from '../storage/word-store.js';
import { computeOverview, bucketByPartOfSpeech, weakestWords, retentionBands, buildWeeklyPlan } from './analytics-engine.js';

const TRAINING_STATS_KEY='wordpilot.v24.trainingStats';
const $=(s,root=document)=>root.querySelector(s);
const escapeHTML=(s='')=>String(s).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let lastReport='';

function bar(value,total){ const pct=total?Math.max(4,Math.round(value/total*100)):0; return `<i style="width:${pct}%"></i>`; }

export async function renderAnalytics(){
  const root=$('#analyticsApp'); if(!root) return;
  const words=await readWords();
  const progress=await readProgress();
  const training=await readKV(TRAINING_STATS_KEY,{total:0,correct:0,streak:0,modes:{}});
  const o=computeOverview(words,progress);
  const pos=bucketByPartOfSpeech(words);
  const weak=weakestWords(words);
  const bands=retentionBands(words);
  const plan=buildWeeklyPlan(words);
  const accuracy=training.total?Math.round(training.correct/training.total*100):0;
  lastReport = `WordPilot 学习报告\n总词数：${o.total}\n待学习：${o.due}\n新词：${o.fresh}\n熟词：${o.mastered}\n专项训练：${training.total} 题，正确率 ${accuracy}%\n建议：${plan.join(' ')}`;
  root.innerHTML=`<div class="analytics-grid"><section class="analytics-card wide"><h3>总览</h3><div class="report-stats"><div><b>${o.total}</b><span>总词数</span></div><div><b>${o.due}</b><span>待学习</span></div><div><b>${o.mastered}</b><span>熟词</span></div><div><b>${o.quality}%</b><span>词库质量</span></div><div><b>${training.total||0}</b><span>训练题数</span></div><div><b>${accuracy}%</b><span>训练正确率</span></div></div></section><section class="analytics-card"><h3>掌握度分布</h3>${bands.map(b=>`<div class="bar-row"><span>${escapeHTML(b.name)}</span><div class="bar">${bar(b.count,o.total)}</div><b>${b.count}</b></div>`).join('')}</section><section class="analytics-card"><h3>词性分布</h3>${pos.slice(0,8).map(p=>`<div class="bar-row"><span>${escapeHTML(p.pos)}</span><div class="bar">${bar(p.count,o.total)}</div><b>${p.count}</b></div>`).join('')||'<p class="hint">暂无数据。</p>'}</section><section class="analytics-card"><h3>薄弱词</h3><div class="weak-list">${weak.map(w=>`<span>${escapeHTML(w.word)} <small>${w.lapses||0}错</small></span>`).join('')||'<p class="hint">暂无薄弱词。</p>'}</div></section><section class="analytics-card wide"><h3>学习建议</h3><ul class="plan-list">${plan.map(x=>`<li>${escapeHTML(x)}</li>`).join('')}</ul></section></div>`;
}

export function bootAnalyticsView(){
  renderAnalytics();
  $('#refreshAnalyticsBtn') && ($('#refreshAnalyticsBtn').onclick=renderAnalytics);
  $('#exportReportBtn') && ($('#exportReportBtn').onclick=()=>{
    const blob=new Blob([lastReport||'暂无报告'],{type:'text/plain;charset=utf-8'});
    const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='wordpilot-report.txt'; a.click(); URL.revokeObjectURL(a.href);
  });
}
