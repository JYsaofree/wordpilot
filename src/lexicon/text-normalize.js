export function cleanText(value = ''){ return String(value || '').replace(/\s+/g,' ').trim(); }
export function normalizeLookupKey(value = ''){ return cleanText(value).toLowerCase().replace(/[’‘]/g,"'").replace(/[^a-z\-']/g,'').replace(/^[-']+|[-']+$/g,''); }
export function escapeHTML(value = ''){ return String(value).replace(/[&<>'"]/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[ch])); }
export function exampleKey(input = ''){
  const text = typeof input === 'string' ? input : (input?.en || '');
  return cleanText(text).toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
}
export function sentenceContainsWord(sentence, word){
  const s = cleanText(sentence).toLowerCase();
  const w = normalizeLookupKey(word).replace(/[-']/g,'[ -]?');
  if(!w) return false;
  return new RegExp(`\\b${w}(s|ed|ing)?\\b`, 'i').test(s);
}
export function cleanPhonetic(raw = ''){
  let text = cleanText(raw);
  if(!text || /undefined|null|object Object|暂无/i.test(text)) return '';
  text = text.replace(/\u02c8/g,'ˈ').replace(/\u02cc/g,'ˌ').replace(/^US[:：]?\s*/i,'').replace(/^UK[:：]?\s*/i,'');
  text = text.replace(/^\/+|\/+$/g,'').replace(/^\[+|\]+$/g,'').trim();
  return text ? `/${text}/` : '';
}
