export function wordsToAnkiText(words){
  return words.map(w => {
    const m = w.meanings?.[0] || {};
    const front = [w.word, w.phonetic].filter(Boolean).join(' ');
    const back = [m.partOfSpeech, m.zh, m.example?.en, m.example?.zh].filter(Boolean).join('<br>');
    return `${escapeField(front)}\t${escapeField(back)}`;
  }).join('\n');
}
function escapeField(value){ return String(value || '').replace(/\t/g,' ').replace(/\n/g,'<br>'); }
