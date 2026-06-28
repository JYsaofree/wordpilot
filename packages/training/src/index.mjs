export function createMeaningChoice(word, distractors = []) {
  const meaning = word.meanings?.[0];
  if (!meaning) throw new Error('word needs at least one meaning');
  const correct = meaning.zh;
  const options = shuffle([correct, ...distractors.filter(Boolean).slice(0, 3)]).slice(0, 4);
  return { type: 'meaning_choice', wordId: word.id, prompt: word.word, options, expected: correct };
}

export function createSpellingQuestion(word) {
  return { type: 'spelling', wordId: word.id, prompt: word.meanings?.[0]?.zh || word.word, expected: word.word };
}

export function createDictationQuestion(word) {
  return { type: 'dictation', wordId: word.id, prompt: 'Listen and type the word', expected: word.word, speak: word.word };
}

export function createClozeQuestion(word) {
  const example = word.meanings?.[0]?.example?.en || word.usageExamples?.[0]?.en || '';
  const blank = example.replace(new RegExp(`\\b${escapeRegExp(word.word)}\\b`, 'i'), '____');
  return { type: 'cloze', wordId: word.id, prompt: blank || `Use ${word.word} in context`, expected: word.word };
}

export function scoreAnswer(question, answer) {
  const expected = normalize(question.expected);
  const actual = normalize(answer);
  return { correct: expected === actual, expected: question.expected, answer, type: question.type, wordId: question.wordId };
}

export function recommendTraining(weakness = {}) {
  const entries = Object.entries(weakness).sort((a, b) => b[1] - a[1]);
  const [top] = entries;
  if (!top || top[1] <= 0) return 'meaning_choice';
  return top[0] === 'spelling' ? 'spelling' : top[0] === 'listening' ? 'dictation' : top[0] === 'usage' ? 'cloze' : 'meaning_choice';
}

function normalize(value) { return String(value || '').trim().toLowerCase(); }
function escapeRegExp(value) { return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
function shuffle(list) { return list.map(value => [Math.random(), value]).sort((a, b) => a[0] - b[0]).map(item => item[1]); }
