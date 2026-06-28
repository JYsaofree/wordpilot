import { createReviewState } from '../../core/src/index.mjs';

export function scheduleReview(review = createReviewState(), grade = 3, now = new Date()) {
  const safeGrade = Math.max(0, Math.min(5, Number(grade)));
  const state = createReviewState(review);
  const failed = safeGrade < 3;
  const repetitions = failed ? 0 : state.repetitions + 1;
  const lapses = state.lapses + (failed ? 1 : 0);
  const difficulty = Math.max(1, Math.min(10, state.difficulty + (failed ? 0.4 : safeGrade >= 4 ? -0.15 : 0.05)));
  const base = failed ? 1 : repetitions === 1 ? 1 : repetitions === 2 ? 3 : Math.max(4, Math.round((state.interval || 3) * (2.55 - difficulty / 20)));
  const due = new Date(now); due.setDate(due.getDate() + base);
  return { ...state, due: due.toISOString().slice(0, 10), interval: base, repetitions, lapses, lastGrade: safeGrade, stability: failed ? Math.max(0.1, state.stability * 0.45) : Math.max(1, state.stability + base * 0.6), difficulty };
}

export function buildDueQueue(words = [], date = new Date().toISOString().slice(0, 10), limit = 80) {
  return words.filter(word => !word.review?.due || word.review.due <= date).sort((a, b) => String(a.review?.due || '').localeCompare(String(b.review?.due || ''))).slice(0, limit);
}

export function applyTrainingFeedback(review = createReviewState(), event = {}) {
  const state = createReviewState(review);
  if (event.correct) return state;
  const key = event.type?.includes('spell') ? 'spelling' : event.type?.includes('listen') || event.type?.includes('dictation') ? 'listening' : event.type?.includes('cloze') ? 'usage' : 'meaning';
  return { ...state, weakness: { ...state.weakness, [key]: Number(state.weakness[key] || 0) + 1 } };
}

export function planDailyLoad(words = [], maxNew = 20, maxReview = 120, date = new Date().toISOString().slice(0, 10)) {
  const due = buildDueQueue(words, date, maxReview);
  const dueIds = new Set(due.map(word => word.id));
  const fresh = words.filter(word => !dueIds.has(word.id) && (word.review?.repetitions || 0) === 0).slice(0, maxNew);
  return { due, fresh, total: due.length + fresh.length };
}
