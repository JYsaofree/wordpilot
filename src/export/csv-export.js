export function wordsToCSV(words){
  const header = ['word','phonetic','pos','meaning','example','translation','due','box','repetitions'];
  const rows = words.map(w => {
    const m = w.meanings?.[0] || {};
    return [w.word,w.phonetic,m.partOfSpeech,m.zh,m.example?.en,m.example?.zh,w.due,w.box,w.repetitions].map(csvCell).join(',');
  });
  return [header.join(','), ...rows].join('\n');
}
function csvCell(value = ''){ return `"${String(value ?? '').replace(/"/g,'""')}"`; }
export function downloadText(filename, text, type = 'text/plain'){
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 500);
}
