export function toAnkiTSV(words=[]){
  return (words||[]).map(w=>{
    const m=w.meanings?.[0]||{};
    const ex=m.example||w.examples?.[0]||{};
    const front=w.word||'';
    const back=[w.phonetic||'', `${m.partOfSpeech||''} ${m.zh||''}`, ex.en||'', ex.zh||''].filter(Boolean).join('<br>');
    return `${front.replace(/\t/g,' ')}\t${back.replace(/\t/g,' ')}`;
  }).join('\n');
}
