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
  contrast: '易混辨析',
  definition: '英英释义',
  retry: '本组回练',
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
    order: 'book',
    autoplay: false,
    cards: {},
    stars: [],
    notes: {},
    custom: {},
    days: {},
    session: null,
  }
}

export function day(offset = 0, now = new Date()) {
  const d = new Date(now)
  if (offset) {
    // Some zones skip the final hour of a day. Carrying 23:xx into
    // that gap would roll the calendar forward an extra day.
    d.setHours(12, 0, 0, 0)
    d.setDate(d.getDate() + offset)
  }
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
    const due = now + 600000
    return {
      ...next, streak: 0, misses: card.misses + 1, interval: 0,
      due: card.due > now ? Math.min(card.due, due) : due,
    }
  }
  // Partial recall of a new word needs a shorter learning step. For
  // established cards reduce the interval, keeping an earlier pending review.
  if (grade === 1 && card.interval === 0) {
    const due = now + 30 * 60000
    return { ...next, streak: 0, interval: 0, due: card.due > now ? Math.min(card.due, due) : due }
  }
  let streak = card.streak + 1
  let interval
  if (grade === 1) {
    streak = 1
    interval = Math.max(1, Math.min(7, Math.round(card.interval / 2)))
  } else if (streak === 1) interval = 1
  else if (streak === 2) {
    // A repeatedly missed word gets one shorter step after its one-day review.
    // Use the card's existing ease. No extra step for ordinary cards.
    const relearning = card.interval === 1 && card.repeatedMiss === true
    interval = Math.max(relearning ? 2 : 6, Math.round(card.interval * ease))
  }
  else interval = Math.min(365, Math.round(card.interval * ease))
  const due = new Date(day(interval, now) + 'T00:00:00').getTime()
  return {
    ...next,
    streak,
    interval,
    due: grade === 1 && card.due > now ? Math.min(card.due, due) : due,
  }
}

function independentPrompt(item, mode) {
  return mode !== 'retry' && (item?.type === 'spell' || item?.type === 'blank')
}

// Exclude answers prepared for an earlier deadline or left in a draft for
// a whole learning window. Keep them usable, without treating them as new tests.
function staleDraft(old, now, item) {
  const time = item?.draftAt
  return time !== undefined && (time > now || now - time >= 30 * 60000 ||
    (old?.due <= now && time < old.due))
}
function recentDayRating(old, now) {
  return old?.interval > 0 && old.due <= now && old.gradedAt <= now &&
    now - old.gradedAt < 30 * 60000
}
function recentExposure(old, now) {
  return !!old?.drillAt && old.drillAt <= now && now - old.drillAt < 30 * 60000
}

// A correct extra drill affects practice totals, never the formal deadline.
// Recognizing an answer must not consume a due recall on any card.
export function nextCard(old, grade, now = Date.now(), item, mode) {
  if (grade === 2 && old) {
    const recognition = item && !independentPrompt(item, mode)
    const carried = staleDraft(old, now, item)
    if (old.skipped || old.due > now || recognition || carried) {
      // Recognition or help just before midnight can give away the next
      // day review, too. Keep minute steps and early unaided recall intact.
      if (item && !old.skipped && old.interval > 0 &&
          (old.interval >= 7 || recognition || carried || item.hint || item.assisted))
        return { ...old, drillAt: Math.max(now, old.drillAt || 0) }
      return { ...old }
    }
  }
  // Keep the actual answer for the report. Assisted recall uses the existing
  // partial-recall step, including the weak-word flag and next deadline.
  const supported = item?.hint || (independentPrompt(item, mode) &&
    (item.assisted || recentExposure(old, now) || staleDraft(old, now, item)))
  const rating = grade === 2 && supported ? 1 : grade
  // Midnight can follow a first success or an early partial rating that
  // kept an earlier deadline. Repeat the one-day step for a fresh recall.
  const recent = rating === 2 && independentPrompt(item, mode) && recentDayRating(old, now)
  const card = schedule(recent ? { ...old, streak: 0 } : old, rating, now)
  // Repeated failures in the same minute steps are real attempts, but not
  // independent reasons to keep lowering the growth factor for months.
  if (grade === 0 && old?.interval === 0 && old.error)
    card.ease = old.ease
  // Only the current lapse cluster warrants an extra step. Historical misses
  // do not make every later isolated mistake a repeat.
  if (rating === 0 && old?.error) card.repeatedMiss = true
  if (card.skipped || card.interval > 1) delete card.repeatedMiss
  delete card.drillAt
  card.error = rating === 0 || (rating === 1 && !!old?.error)
  if (item) {
    card.gradedAt = now
    card.lastGrade = rating
  }
  return card
}

export function newWords(s, keys, dict) {
  const unseen = keys.filter((k) => !Object.hasOwn(s.cards, k))
  if (s.order === 'example') {
    const inContext = (k) => !!dict[k]?.ex
    return [...unseen.filter(inContext), ...unseen.filter((k) => !inContext(k))]
  }
  if (s.order === 'exam') {
    const groups = Array.from({ length: 6 }, () => [])
    for (const k of unseen) {
      const tags = dict[k]?.b || []
      const overlaps = ['cet6', 'ky'].includes(s.book) && tags.includes('cet4')
      const basic = tags.includes('core') && s.book !== 'core'
      const overlapCount = Number(overlaps) + Number(basic)
      const hasContext = dict[k]?.ex && dict[k].en
      groups[2 * overlapCount + (hasContext ? 0 : 1)].push(k)
    }
    return groups.flat()
  }
  if (s.order === 'random') return shuffle(unseen)
  return unseen
}

// The current batch can shrink when the daily goal is lowered. Preserve the
// answered prefix and a revealed card so an edit never loses visible feedback.
export function adjustBatch(s, now = Date.now()) {
  const session = s.session
  if (session?.mode !== 'learn') return
  const remaining = Math.max(0, s.goal - (s.days[day(0, now)]?.new || 0))
  const keep = Math.max(session.feedback ? 1 : 0, remaining)
  if (!keep) s.session = null
  else session.items = session.items.slice(0, session.index + keep)
}

export function dueList(s, now = Date.now()) {
  const ordered = []
  for (const k of Object.keys(s.cards)) {
    const c = s.cards[k]
    if (!c.skipped && c.due <= now) ordered.push({ k, c })
  }
  ordered.sort((a, b) => a.c.due - b.c.due)
  const size = s.batch
  // No meaningful lateness difference within the same midnight cohort.
  if (!size || ordered.length <= size || ordered[0].c.due === ordered.at(-1).c.due)
    return ordered.map(row => row.k)
  // Keep a third of the batch for the oldest entries. For other seats,
  // prioritize relative lateness, including the 10/30-minute learning steps.
  // This is a priority score, not a probability of recall. Keep only the
  // best candidates (at most 20) instead of sorting the whole book twice.
  // After a long break, restore chronological order for day intervals. Keep room
  // for recently failed items. Ordinary smaller backlogs keep the usual mix.
  const prolonged = now - ordered[0].c.due >= 7 * 86400000
  const reserve = prolonged ? size - Math.ceil(size / 5) : Math.ceil(size / 3)
  const capacity = size - reserve
  const urgent = []
  for (let i = reserve; i < ordered.length && capacity; i++) {
    const row = ordered[i], c = row.c
    // Leave unused learning seats to the chronological pass below.
    if (prolonged && c.interval) continue
    const step = c.interval ? c.interval * 86400000 : (c.lastGrade === 1 ? 30 : 10) * 60000
    const rank = (now - c.due) / step + (c.interval === 0 ? 1 : 0)
    let at = urgent.length
    if (at === capacity && rank <= urgent[at - 1].rank) continue
    while (at && rank > urgent[at - 1].rank) at--
    urgent.splice(at, 0, { row, rank })
    if (urgent.length > capacity) urgent.pop()
  }
  const queue = []
  let offset = 0
  for (let i = 0; i < reserve; i++) {
    if (offset < urgent.length) queue.push(urgent[offset++].row.k)
    queue.push(ordered[i].k)
    if (offset < urgent.length) queue.push(urgent[offset++].row.k)
  }
  const selected = new Set(queue)
  for (const row of ordered) if (!selected.has(row.k)) queue.push(row.k)
  return queue
}
export function mastered(c) {
  // Preserve the original scheduling convention for manually known words.
  // The report separates these from observed long-delay successes.
  return c && (c.skipped || (c.interval >= 21 && !c.error && c.lastGrade === 2 &&
    c.weekCheck?.result === 'pass' && c.weekCheck.date === c.last))
}

// Do not grade spelling distinctions on identical or near-indistinguishable audio.
const sameRecording = [
  ['accessary', 'accessory'],
  ['draw', 'drawer'],
  ['equip', 'equipe'],
  ['precede', 'proceed'],
  ['vitamin', 'vitamine'],
]
function variants(ipa) {
  return (ipa || '').replace(/[ˈˌ/.\s]/g, '').split(',').filter(Boolean)
}
export function listeningDistractor(target, candidate, dict, uk) {
  if (target === candidate || !Object.hasOwn(dict, candidate)) return false
  if (sameRecording.some((pair) => pair.includes(target) && pair.includes(candidate))) return false
  const sounds = new Set([...variants(dict[target]?.us), ...variants(uk[target])])
  return [...variants(dict[candidate].us), ...variants(uk[candidate])].every(
    (sound) => !sounds.has(sound),
  )
}

export function shuffle(list) {
  const copy = list.slice()
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}
function totals(s, date) {
  return (s.days[date] ||= { new: 0, review: 0, correct: 0, answers: 0, seconds: 0 })
}

// Assign active seconds to the local day they start in, including sessions
// that span midnight. The caller caps idle time before passing the range.
export function addStudyTime(s, start, end) {
  let cursor = start
  while (cursor + 1000 <= end) {
    const midnight = new Date(day(1, cursor) + 'T00:00').getTime()
    const elapsed = Math.min(
      Math.floor((end - cursor) / 1000),
      Math.ceil((midnight - cursor) / 1000),
    )
    totals(s, day(0, cursor)).seconds += elapsed
    cursor += elapsed * 1000
  }
  return cursor
}

export function record(s, key, grade, now = Date.now()) {
  const stats = totals(s, day(0, now))
  const old = s.cards[key]
  if (grade === 'skip') stats.skips = (stats.skips || 0) + 1
  else if (!old) stats.new++
  const current = s.session?.items[s.session.index]
  const item = current?.k === key ? current : undefined
  const mode = s.session?.mode
  const card = nextCard(old, grade, now, item, mode)
  // A skipped first encounter never increments new, even if restored later.
  if (!old) card.newCounted = grade !== 'skip'
  if (grade !== 'skip' && independentPrompt(item, mode)) {
    if (staleDraft(old, now, item)) item.carried = true
    // The calendar day changed before the memory window did. Classify
    // this attempt without downgrading a correct grade or adding a weak word.
    else if (item.assisted || recentExposure(old, now) || recentDayRating(old, now)) item.hint = true
  }
  if (grade !== 'skip') {
    if (old && !old.skipped && old.due <= now && card.due !== old.due) stats.review++
    stats.answers++
    if (grade === 2) stats.correct++
  }
  // A due spelling or cloze drill asks for the same recall as review.
  // Keep retry results separate and never overwrite today's first test.
  if (grade !== 'skip' && independentPrompt(item, mode) && !item.carried && !old?.skipped && old?.due <= now) {
    item.dueTest = true
    const date = day(0, now)
    if (card.dueTest?.date !== date) {
      card.dueTest = { date, correct: grade === 2, hint: !!item.hint }
      // Keep at most one long-delay observation per word. Old backups have
      // no such evidence. Never infer a pass from an assigned future interval.
      if (old.interval >= 7 && old.lastGrade !== 'skip' && Number.isSafeInteger(old.gradedAt) &&
          now - Math.max(old.gradedAt, old.drillAt || 0) >= 7 * 86400000) {
        card.weekCheck = { date, result: item.hint ? 'hint' : grade === 2 ? 'pass' : 'miss' }
      }
    }
  }
  s.cards[key] = card
}
export function streak(days) {
  const now = Date.now()
  const studied = (d) => days[d] && days[d].new + days[d].answers + days[d].review > 0
  let i = studied(day(0, now)) ? 0 : 1
  const start = i
  while (studied(day(-i, now))) i++
  return i - start
}

// An early CET list used two alternate keys. Preserve the earlier review
// deadline and practice history when both spellings were studied.
const aliases = { reservior: 'reservoir', uptodate: 'up-to-date' }
export function canonical(key) {
  return Object.hasOwn(aliases, key) ? aliases[key] : key
}

export function exampleMatch(text, target) {
  const literal = target.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  // Capture the leading boundary instead of requiring lookbehind on older Safari.
  const match = text.match(new RegExp(`(^|[^\\p{L}\\p{N}_])(${literal})(?![\\p{L}\\p{N}_])`, 'iu'))
  return match && { 0: match[2], index: match.index + match[1].length }
}

function migrateKeys(s, dict) {
  for (const [old, key] of Object.entries(aliases)) {
    if (!Object.hasOwn(dict, key)) continue
    if (s.notes?.[old] !== undefined) {
      s.notes[key] ??= s.notes[old]
      delete s.notes[old]
    }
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
      s.custom[key] ||= { w: dict[key].w, zh: s.custom[old].zh }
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
  s.order ??= 'book'
  s.autoplay ??= false
  check(['book', 'example', 'random', 'exam'].includes(s.order) && typeof s.autoplay === 'boolean')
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
    check(typeof w.zh === 'string' && w.zh.length > 0 && (w.zh.length <= 500 || (w.zh.length <= 1000 && [...w.zh].length <= 500)))
  }
  check(s.stars.every(valid))
  if (s.notes === undefined) s.notes = {}
  check(obj(s.notes))
  for (const [k, note] of Object.entries(s.notes)) {
    check(valid(k) && typeof note === 'string' && note.length <= 400)
  }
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
    if (c.gradedAt !== undefined) check(count(c.gradedAt))
    if (c.repeatedMiss !== undefined) check(typeof c.repeatedMiss === 'boolean')
    if (c.drillAt !== undefined) check(count(c.drillAt))
    if (c.weekCheck !== undefined)
      check(obj(c.weekCheck) && date(c.weekCheck.date) &&
        ['pass', 'miss', 'hint'].includes(c.weekCheck.result))
    if (c.lastGrade !== undefined) check([0, 1, 2, 'skip'].includes(c.lastGrade))
    if (c.newCounted !== undefined) check(typeof c.newCounted === 'boolean')
    if (c.dueTest !== undefined)
      check(obj(c.dueTest) && date(c.dueTest.date) && typeof c.dueTest.correct === 'boolean' &&
        typeof c.dueTest.hint === 'boolean')
    check(c.skipped ? c.due === null : count(c.due) && c.due < 8640000000000000)
  }
  for (const [k, d] of Object.entries(s.days)) {
    check(
      date(k) &&
        obj(d) &&
        ['new', 'review', 'correct', 'answers', 'seconds'].every((f) => count(d[f])) &&
        (d.skips === undefined || count(d.skips)) &&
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
    check(a.book === undefined || Object.hasOwn(books, a.book))
    check(
      count(a.index) &&
        a.index < a.items.length &&
        Array.isArray(a.results) &&
        a.results.length === a.index,
    )
    check(a.results.every((v) => [0, 1, 2, 'skip'].includes(v)))
    if (a.draft !== undefined) {
      check(
        typeof a.draft === 'string' &&
          a.draft.length <= 80 &&
          ['spell', 'blank'].includes(a.items[a.index]?.type) &&
          !a.feedback,
      )
    }
    if (a.feedback) {
      const f = a.feedback
      check(
        obj(f) &&
          [undefined, 0, 2].includes(f.grade) &&
          typeof f.given === 'string' &&
          typeof f.wasReview === 'boolean',
      )
      if (f.grade !== undefined) {
        // The card may already have migrated while this device kept its feedback.
        const key = a.items[a.index]?.k
        check(typeof key === 'string' && (Object.hasOwn(s.cards, key) ||
          (Object.hasOwn(dict, canonical(key)) && Object.hasOwn(s.cards, canonical(key)))))
      }
    }
    for (const i of a.items) {
      check(
        obj(i) &&
          valid(i.k) &&
          [
            'card',
            'back',
            'spell',
            'listen',
            'blank',
            'choose',
            'meaning',
            'contrast',
            'definition',
          ].includes(i.type),
      )
      if (i.draftAt !== undefined) check(count(i.draftAt) && ['spell', 'blank'].includes(i.type))
      for (const flag of ['hint', 'assisted', 'carried', 'opened'])
        if (i[flag] !== undefined) check(typeof i[flag] === 'boolean')
      if (i.dueTest !== undefined) check(typeof i.dueTest === 'boolean')
      // A content update may retire a poor example or definition. Keep
      // the learner's queue and results, using a prompt the word supports.
      if (i.type === 'blank' && !dict[canonical(i.k)]?.ex) i.type = 'spell'
      if (i.type === 'definition' && !dict[canonical(i.k)]?.en) {
        i.type = 'card'
        delete i.choices
      }
      if (i.type === 'contrast') check(dict[i.k]?.pair)
      if (['listen', 'choose', 'meaning', 'contrast', 'definition'].includes(i.type))
        check(Array.isArray(i.choices) && i.choices.includes(i.k) && i.choices.every(valid))
    }
  }
  return migrateKeys(s, dict)
}
// Align typed and expected text, including missing or extra letters. Cap
// lengths at the maximum supported custom word size.
export function spellingDiff(input, expected) {
  const typed = [...input.toLowerCase().slice(0, 80)]
  const target = [...expected.toLowerCase()]
  const distance = Array.from({ length: typed.length + 1 }, (_, i) =>
    Array.from({ length: target.length + 1 }, (_, j) => i + j),
  )
  for (let i = 1; i <= typed.length; i++) {
    for (let j = 1; j <= target.length; j++) {
      const cost = typed[i - 1] === target[j - 1] ? 0 : 1
      distance[i][j] = Math.min(
        distance[i - 1][j - 1] + cost,
        distance[i - 1][j] + 1,
        distance[i][j - 1] + 1,
      )
    }
  }
  let i = typed.length
  let j = target.length
  const pairs = []
  while (i || j) {
    const same = typed[i - 1] === target[j - 1]
    if (i && j && distance[i][j] === distance[i - 1][j - 1] + (same ? 0 : 1)) {
      pairs.push([typed[--i], target[--j]])
    } else if (i && distance[i][j] === distance[i - 1][j] + 1) {
      pairs.push([typed[--i], ''])
    } else {
      pairs.push(['', target[--j]])
    }
  }
  return pairs.reverse()
}
