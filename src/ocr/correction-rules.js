export const OCR_CORRECTIONS = new Map(Object.entries({
  creat:'create', canclidate:'candidate', complalnt:'complaint', correletion:'correlation', discrimlnate:'discriminate',
  sustalnable:'sustainable', affectlon:'affection', addlction:'addiction', algorlthmic:'algorithmic', telecommunicatlon:'telecommunication'
}));
export function correctOCRWord(word){
  const clean = String(word || '').toLowerCase().replace(/[^a-z\-']/g,'');
  if(OCR_CORRECTIONS.has(clean)) return OCR_CORRECTIONS.get(clean);
  return clean.replace(/rn/g,'m').replace(/vv/g,'w');
}
export function extractWordsFromOCR(text){
  const raw = String(text || '').match(/[A-Za-z][A-Za-z'\-]{1,}/g) || [];
  return [...new Set(raw.map(correctOCRWord).filter(w => w.length > 1))];
}
