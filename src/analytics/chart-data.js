export function toBarChartData(items, labelKey = 'label', valueKey = 'value'){
  return { labels:items.map(x=>x[labelKey]), values:items.map(x=>x[valueKey]) };
}
export function toMasteryChart(distribution){ return toBarChartData(distribution.map(x=>({ label:`箱 ${x.box}`, value:x.count }))); }
export function toPosChart(distribution){ return toBarChartData(distribution.map(x=>({ label:x.pos, value:x.count }))); }
export function rollingDailyStats(history = [], days = 7){
  const map = new Map();
  for(let i=days-1;i>=0;i--){
    const d = new Date();
    d.setDate(d.getDate()-i);
    map.set(d.toISOString().slice(0,10), { date:d.toISOString().slice(0,10), total:0, correct:0 });
  }
  for(const item of history){
    const key = String(item.at || '').slice(0,10);
    if(map.has(key)){
      map.get(key).total += 1;
      if(item.correct) map.get(key).correct += 1;
    }
  }
  return [...map.values()].map(x => ({ ...x, accuracy:x.total ? Math.round(x.correct/x.total*100) : 0 }));
}
