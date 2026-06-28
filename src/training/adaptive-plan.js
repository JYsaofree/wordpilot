import { isDue, isNew, isMastered } from '../domain/word-model.js';
export function buildAdaptiveTrainingPlan(words, history = []){
  const weakIds = new Set(history.filter(h => !h.correct).map(h => h.wordId));
  const due = words.filter(isDue).length;
  const fresh = words.filter(isNew).length;
  const weak = words.filter(w => weakIds.has(w.id) || Number(w.lapses || 0) > 0).length;
  const mastered = words.filter(isMastered).length;
  const plan = [];
  if(due) plan.push({ mode:'recognition', title:'先复习到期词', size:Math.min(30,due), priority:100 });
  if(weak) plan.push({ mode:'cloze', title:'用完形填空修复薄弱语境', size:Math.min(20,weak), priority:90 });
  if(fresh) plan.push({ mode:'spelling', title:'新词拼写巩固', size:Math.min(20,fresh), priority:70 });
  if(mastered) plan.push({ mode:'dictation', title:'熟词听写防遗忘', size:Math.min(15,mastered), priority:50 });
  plan.push({ mode:'usage-choice', title:'搭配 / 用法辨析', size:12, priority:40 });
  return plan.sort((a,b)=>b.priority-a.priority);
}
export function explainPlan(plan){
  return plan.map((p,i)=>`${i+1}. ${p.title}：${p.mode}，建议 ${p.size} 题`).join('\n');
}
