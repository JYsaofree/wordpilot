export const books = {
  cet4: ['大学英语四级', 'CET-4'],
  cet6: ['大学英语六级', 'CET-6'],
  ky: ['考研英语', 'KY'],
  core: ['高频核心词汇', 'CORE'],
  mix: ['易混淆词汇', 'PAIRS'],
  custom: ['自定义单词本', 'MY'],
}
export const modes = {
  learn: '每日学习',
  review: '到期复习',
  recall: '英译中',
  reverse: '中译英',
  spell: '拼写练习',
  listen: '听音辨词',
  blank: '例句填空',
  errors: '错词强化',
  random: '随机测试',
  stage: '阶段测验',
  stars: '收藏复习',
}

export function initial() {
  return {
    version: 1,
    revision: 0,
    book: 'cet4',
    goal: 20,
    batch: 10,
    theme: 'light',
    accent: 'us',
    voice: 'auto',
    cards: {},
    stars: [],
    custom: {},
    days: {},
    session: null,
  }
}

export function day(offset = 0, now = new Date()) {
  const d = new Date(now)
  d.setDate(d.getDate() + offset)
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-')
}

// SM-2 variant. Calendar dates, not 24-hour offsets, define the longer intervals.
export function schedule(old, grade, now = Date.now()) {
  const today = day(0, now)
  const card = old || { first: today, ease: 2.5, streak: 0, interval: 0, misses: 0 }
  if (grade === 'skip') return { ...card, skipped: true, due: null }
  const ease = Math.max(1.3, Math.min(3, card.ease + [-0.2, -0.15, 0.05][grade]))
  const next = { ...card, skipped: false, ease, last: today }
  if (grade === 0) {
    return { ...next, streak: 0, misses: card.misses + 1, interval: 0, due: now + 600000 }
  }
  const streak = grade === 1 ? 0 : card.streak + 1
  const interval =
    grade === 1
      ? Math.max(1, Math.round(card.interval * 0.5))
      : streak === 1
        ? 1
        : streak === 2
          ? 6
          : Math.min(365, Math.round(card.interval * ease))
  return { ...next, streak, interval, due: new Date(day(interval, now) + 'T00:00:00').getTime() }
}

export function dueList(s, now = Date.now()) {
  return Object.keys(s.cards)
    .filter((k) => !s.cards[k].skipped && s.cards[k].due <= now)
    .sort((a, b) => s.cards[a].due - s.cards[b].due)
}
export function mastered(c) {
  return c && (c.skipped || c.interval >= 21)
}
export function shuffle(list) {
  const copy = list.slice()
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}
export function record(s, key, grade, now = Date.now()) {
  const d = day(0, now)
  const stats = (s.days[d] ||= { new: 0, review: 0, correct: 0, answers: 0, seconds: 0 })
  const old = s.cards[key]
  if (!old) stats.new++
  else if (!old.skipped && old.due <= now) stats.review++
  const mistake = grade === 0
  // Early successful drills count toward practice without pushing a due date away.
  const early = old && (old.skipped || old.due > now)
  const card = early && grade === 2 ? { ...old } : schedule(old, grade, now)
  if (grade !== 'skip') {
    stats.answers++
    if (grade === 2) stats.correct++
  }
  card.error = mistake || (grade === 1 && !!old?.error)
  s.cards[key] = card
}
export function streak(days) {
  const studied = (d) => days[d] && days[d].new + days[d].answers + days[d].review > 0
  let i = studied(day()) ? 0 : 1
  const start = i
  while (studied(day(-i))) i++
  return i - start
}

// An early CET list used two alternate keys. Preserve the earlier review
// deadline and practice history when both spellings were studied.
const aliases = { reservior: 'reservoir', uptodate: 'up-to-date' }
export function canonical(key) {
  return Object.hasOwn(aliases, key) ? aliases[key] : key
}
function migrateKeys(s, dict) {
  for (const [old, key] of Object.entries(aliases)) {
    if (!Object.hasOwn(dict, key)) continue
    const previous = s.cards[old]
    if (previous) {
      const other = s.cards[key]
      let card = previous
      if (other) {
        const firstDue = (previous.due ?? Infinity) < (other.due ?? Infinity) ? previous : other
        card = {
          ...firstDue,
          first: previous.first < other.first ? previous.first : other.first,
          misses: previous.misses + other.misses,
          error: previous.error || other.error,
        }
      }
      s.cards[key] = card
      delete s.cards[old]
    }
    if (s.custom[old]) {
      s.custom[key] ||= { w: dict[key].w, zh: dict[key].zh }
      delete s.custom[old]
    }
  }
  s.stars = [...new Set(s.stars.map(canonical))]
  for (const item of s.session?.items || []) {
    item.k = canonical(item.k)
    if (item.choices) item.choices = [...new Set(item.choices.map(canonical))]
  }
  return s
}

export function validate(s, dict) {
  const check = (ok) => {
    if (!ok) throw Error('备份格式或数据无效，未覆盖当前进度')
  }
  const obj = (x) => x && typeof x === 'object' && !Array.isArray(x)
  const count = (n) => Number.isSafeInteger(n) && n >= 0
  const date = (x) =>
    typeof x === 'string' && /^\d{4}-\d\d-\d\d$/.test(x) && day(0, new Date(x + 'T12:00')) === x
  check(
    obj(s) &&
      s.version === 1 &&
      Object.hasOwn(books, s.book) &&
      count(s.goal) &&
      s.goal >= 1 &&
      s.goal <= 200,
  )
  check(
    [5, 10, 20, 30].includes(s.batch) &&
      ['light', 'dark'].includes(s.theme) &&
      ['us', 'gb'].includes(s.accent) &&
      ['auto', 'offline'].includes(s.voice),
  )
  check(obj(s.custom) && obj(s.days) && obj(s.cards) && Array.isArray(s.stars))
  const valid = (k) =>
    typeof k === 'string' && (Object.hasOwn(dict, canonical(k)) || Object.hasOwn(s.custom, k))
  for (const [k, w] of Object.entries(s.custom)) {
    check(
      obj(w) &&
        typeof w.w === 'string' &&
        w.w.toLowerCase() === k &&
        /^[a-z][a-z .'-]{0,79}$/.test(k),
    )
    check(k !== 'constructor' && Object.keys(w).every((f) => ['w', 'zh'].includes(f)))
    check(typeof w.zh === 'string' && w.zh.length > 0 && w.zh.length <= 500)
  }
  check(s.stars.every(valid))
  for (const [k, c] of Object.entries(s.cards)) {
    check(
      valid(k) &&
        obj(c) &&
        date(c.first) &&
        Number.isFinite(c.ease) &&
        c.ease >= 1.3 &&
        c.ease <= 3,
    )
    check(
      count(c.interval) &&
        count(c.streak) &&
        count(c.misses) &&
        typeof c.skipped === 'boolean' &&
        typeof c.error === 'boolean',
    )
    check(c.skipped ? c.due === null : count(c.due) && c.due < 8640000000000000)
  }
  for (const [k, d] of Object.entries(s.days)) {
    check(
      date(k) &&
        obj(d) &&
        ['new', 'review', 'correct', 'answers', 'seconds'].every((f) => count(d[f])) &&
        d.correct <= d.answers,
    )
  }
  if (s.session !== null) {
    const a = s.session
    check(
      obj(a) &&
        Object.hasOwn(modes, a.mode) &&
        Array.isArray(a.items) &&
        a.items.length > 0 &&
        a.items.length <= 500,
    )
    check(
      count(a.index) &&
        a.index < a.items.length &&
        Array.isArray(a.results) &&
        a.results.length === a.index,
    )
    check(a.results.every((v) => [0, 1, 2, 'skip'].includes(v)))
    if (a.feedback) {
      const f = a.feedback
      check(
        obj(f) &&
          [undefined, 0, 2].includes(f.grade) &&
          typeof f.given === 'string' &&
          typeof f.wasReview === 'boolean',
      )
      if (f.grade !== undefined) check(Object.hasOwn(s.cards, a.items[a.index]?.k))
    }
    for (const i of a.items) {
      check(
        obj(i) &&
          valid(i.k) &&
          ['card', 'back', 'spell', 'listen', 'blank', 'choose', 'meaning'].includes(i.type),
      )
      if (i.type === 'blank') check(dict[i.k]?.ex)
      if (['listen', 'choose', 'meaning'].includes(i.type))
        check(Array.isArray(i.choices) && i.choices.includes(i.k) && i.choices.every(valid))
    }
  }
  return migrateKeys(s, dict)
}
