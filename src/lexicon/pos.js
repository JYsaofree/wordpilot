export const POS_META = {
  noun:{ short:'n.', label:'名词' },
  verb:{ short:'v.', label:'动词' },
  adjective:{ short:'adj.', label:'形容词' },
  adverb:{ short:'adv.', label:'副词' },
  preposition:{ short:'prep.', label:'介词' },
  conjunction:{ short:'conj.', label:'连词' },
  pronoun:{ short:'pron.', label:'代词' },
  unknown:{ short:'', label:'词性待确认' }
};
export const POS_ALIASES = {
  n:'noun', noun:'noun', 名词:'noun',
  v:'verb', verb:'verb', 动词:'verb',
  adj:'adjective', adjective:'adjective', 形容词:'adjective',
  adv:'adverb', adverb:'adverb', 副词:'adverb',
  prep:'preposition', preposition:'preposition',
  conj:'conjunction', conjunction:'conjunction',
  pron:'pronoun', pronoun:'pronoun'
};
export function posKey(value = ''){ return POS_ALIASES[String(value || '').toLowerCase().replace(/\.$/,'')] || 'unknown'; }
export function posMeta(value = ''){ return POS_META[posKey(value)] || POS_META.unknown; }
export function inferPosFromWord(word = ''){
  if(/ly$/.test(word)) return 'adverb';
  if(/(tion|sion|ment|ness|ity|ance|ence|ism|ship|er|or)$/.test(word)) return 'noun';
  if(/(ive|ous|al|ic|able|ible|ful|less|ary|ory|ant|ent)$/.test(word)) return 'adjective';
  if(/(ize|ise|ate|ify|en)$/.test(word)) return 'verb';
  return 'unknown';
}
