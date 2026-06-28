import { todayISO } from '../storage/word-store.js';

export function computeOverview(words=[], progress={}){
  const today=todayISO();
  const total=words.length;
  const due=words.filter(w=>!w.due || w.due<=today).length;
  const fresh=words.filter(w=>(w.repetitions||0)===0).length;
  const mastered=words.filter(w=>(w.repetitions||0)>=4 && (w.box||0)>=4).length;
  const lapses=words.reduce((s,w)=>s+Number(w.lapses||0),0);
  const quality=total?Math.round(words.reduce((s,w)=>s+Number(w.qualityScore||0),0)/total):0;
  return {total,due,fresh,mastered,lapses,quality,queue:(progress.queueIds||[]).length};
}

export function bucketByPartOfSpeech(words=[]){
  const map=new Map();
  for(const w of words){
    const pos=w.meanings?.[0]?.partOfSpeech || 'unknown';
    const item=map.get(pos)||{pos,count:0,lapses:0};
    item.count+=1; item.lapses+=Number(w.lapses||0);
    map.set(pos,item);
  }
  return [...map.values()].sort((a,b)=>b.count-a.count);
}

export function weakestWords(words=[], limit=12){
  return [...words].sort((a,b)=>{
    const sa=(Number(b.lapses||0)*4 + (b.repetitions||0<2?2:0) + (100-Number(b.qualityScore||0))/25);
    const sb=(Number(a.lapses||0)*4 + (a.repetitions||0<2?2:0) + (100-Number(a.qualityScore||0))/25);
    return sa-sb;
  }).slice(0,limit);
}

export function retentionBands(words=[]){
  const bands=[{name:'新词',count:0},{name:'初熟',count:0},{name:'稳定',count:0},{name:'掌握',count:0}];
  for(const w of words){
    const r=Number(w.repetitions||0), b=Number(w.box||0);
    if(r===0) bands[0].count++; else if(b<3) bands[1].count++; else if(b<5) bands[2].count++; else bands[3].count++;
  }
  return bands;
}

export function buildWeeklyPlan(words=[]){
  const due=words.filter(w=>!w.due || w.due<=todayISO()).length;
  const weak=words.filter(w=>Number(w.lapses||0)>0).length;
  const fresh=words.filter(w=>Number(w.repetitions||0)===0).length;
  const tasks=[];
  if(due) tasks.push(`今天先完成 ${due} 个到期词。`);
  if(weak) tasks.push(`用“专项训练”集中处理 ${Math.min(weak,30)} 个薄弱词。`);
  if(fresh) tasks.push(`新词较多，建议一日速背每组 15-20 个。`);
  if(!tasks.length) tasks.push('当前节奏很好，可以导入新词或做听写训练保持手感。');
  return tasks;
}
