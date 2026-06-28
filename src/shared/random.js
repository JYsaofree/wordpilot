export function shuffle(list){
  const arr = [...list];
  for(let i=arr.length-1;i>0;i--){
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
export function sample(list, count){ return shuffle(list).slice(0, count); }
export function weightedSample(items, weightFn, count){
  const pool = items.map(item => ({ item, weight:Math.max(0.01, Number(weightFn(item) || 1)) }));
  const out = [];
  while(pool.length && out.length < count){
    const total = pool.reduce((s,x)=>s+x.weight,0);
    let r = Math.random() * total;
    const index = pool.findIndex(x => (r -= x.weight) <= 0);
    out.push(pool.splice(index < 0 ? 0 : index, 1)[0].item);
  }
  return out;
}
