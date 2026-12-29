let soundId = 0
let activeSound, ranges
const voiceIndexes = new Map()
let starterClips
export function setStarterClips(clips) {
  starterClips = clips
}

// Keep a small working set of played public MP3 slices. No player,
// browser voice, user text, object URL or failed download is retained.
const replay = new Map()
let replaySize = 0
// A speculative sentence gets one slot and cannot evict a replay until played.
let pendingSentence, warmedSentence
export function clearReplay() {
  pendingSentence?.abort()
  warmedSentence = undefined
  replay.clear()
  replaySize = 0
}
function forget(id) {
  const bytes = replay.get(id)
  if (bytes) {
    replaySize -= bytes.byteLength
    replay.delete(id)
  }
}
function remember(id, bytes) {
  forget(id)
  replay.set(id, bytes)
  replaySize += bytes.byteLength
  while (replay.size > 24 || replaySize > 1536 * 1024) forget(replay.keys().next().value)
}

export function silence() {
  soundId++
  pendingSentence?.abort()
  if (!activeSound) return
  const { audio, url, abort, update, synthetic } = activeSound
  activeSound.stopFrames?.()
  activeSound = undefined
  abort.abort()
  audio?.pause()
  if (url) URL.revokeObjectURL(url)
  if (synthetic) window.speechSynthesis?.cancel()
  update('idle')
}

// Measure inactivity, not the total transfer time of a pack on a slow link.
async function boundedAsset(path, signal, wait, range, prefetchBytes) {
  const control = new AbortController()
  const stop = () => control.abort()
  if (signal?.aborted) stop()
  signal?.addEventListener('abort', stop, { once: true })
  let timer = setTimeout(stop, wait)
  try {
    const headers = path.endsWith('.bin') ? { 'X-Yaji-Playback': '1' } : {}
    if (range) headers.Range = range
    const priority = prefetchBytes ? 'low' : signal ? 'high' : 'auto'
    const response = await fetch(path, { signal: control.signal, headers, priority })
    if (prefetchBytes && (response.status !== 206 || Number(response.headers.get('Content-Length')) !== prefetchBytes)) {
      control.abort()
      throw Error('Sentence range unavailable')
    }
    if (!response.ok) throw Error('Audio unavailable')
    if (!response.body) return await response.arrayBuffer()
    const reader = response.body.getReader()
    const chunks = []
    while (true) {
      clearTimeout(timer)
      timer = setTimeout(stop, wait)
      const { value, done } = await reader.read()
      if (done) return new Blob(chunks).arrayBuffer()
      chunks.push(value)
    }
  } finally {
    clearTimeout(timer)
    signal?.removeEventListener('abort', stop)
  }
}
function loadAudioJson(name) {
  return boundedAsset('./data/' + name + '.json?v=34yaji1', null, 3500)
    .then(bytes => JSON.parse(new TextDecoder().decode(bytes)))
}

export function audioIndex() {
  return (ranges ??= loadAudioJson('audio').catch((error) => {
    ranges = undefined
    throw error
  }))
}

export function voiceIndex(accent, type = 'voice') {
  accent = type + '-' + accent
  if (!voiceIndexes.has(accent)) {
    voiceIndexes.set(accent, loadAudioJson(accent).catch((error) => {
      voiceIndexes.delete(accent)
      throw error
    }))
  }
  return voiceIndexes.get(accent)
}

export function localVoices(accent) {
  const locale = accent === 'us' ? 'en-us' : 'en-gb'
  let available
  try { available = window.speechSynthesis?.getVoices() || [] } catch { return [] }
  const score = v => /enhanced|natural|premium|neural/i.test(v.name) ? 3 :
    /espeak|festival|compact|pico|flite/i.test(v.name) ? 0 : v.default ? 2 : 1
  return available
    .filter((voice) => voice.localService && voice.lang.replace('_', '-').toLowerCase() === locale)
    .sort((a, b) => score(b) - score(a) || a.name.localeCompare(b.name))
}

async function audioClip(signal, pack, offset, end, length, digest, prefetch = false) {
  const path = './data/' + pack
  async function verified(clip) {
    if (clip.byteLength !== end - offset) return false
    const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', clip))
    return Array.from(hash, n => n.toString(16).padStart(2, '0')).join('') === digest
  }
  // Before the offline worker takes over, request just the original MP3
  // slice. Some static servers ignore Range and return the entire pack.
  if (digest && !navigator.serviceWorker?.controller) {
    try {
      const bytes = await boundedAsset(path, signal, 4800, 'bytes=' + offset + '-' + (end - 1),
        prefetch ? end - offset : undefined)
      const clip = bytes.byteLength === length ? bytes.slice(offset, end) : bytes
      if (await verified(clip)) return clip
    } catch (error) {
      if (signal.aborted) throw error
    }
  }
  if (prefetch) return
  const buffer = await boundedAsset(path, signal, pack.startsWith('garden-') ? 2100 : 4800)
  if (buffer.byteLength < end || (length && buffer.byteLength !== length))
    throw Error('Incomplete audio pack')
  const clip = buffer.slice(offset, end)
  if (digest && !await verified(clip)) throw Error('Invalid recording')
  return clip
}

// Once the word is playing, use its listening time for one small, verified
// sentence. A speculative request must never fall back to a whole pack.
async function warmSentence(clip) {
  if (!clip || warmedSentence?.clip === clip || navigator.connection?.saveData || navigator.serviceWorker?.controller) return
  const [pack, start, end, size, digest] = clip
  const id = [pack, start, end, size].join(':')
  if (replay.has(id) || end - start > 32768) return
  const request = new AbortController()
  pendingSentence = request
  try {
    const bytes = await audioClip(request.signal, pack, start, end, size, digest, true)
    if (bytes && !request.signal.aborted) warmedSentence = { clip, bytes }
  } catch {
    // Interrupted or unavailable. A deliberate tap uses the normal player.
  } finally {
    if (pendingSentence === request) pendingSentence = undefined
  }
}

function speechLifecycle(slot, state, source, value = 0) {
  if (slot.id !== soundId || slot !== activeSound) return
  if (state !== 'playing') slot.stopFrames?.()
  if (source) slot.source = source
  slot.update(state, source, value)
  if (state === 'ended' || state === 'error') {
    if (slot.url) URL.revokeObjectURL(slot.url)
    activeSound = undefined
  }
}

async function playClip(slot, bytes, source, speed) {
  if (slot.id !== soundId) return
  slot.url = URL.createObjectURL(new Blob([bytes], { type: 'audio/mpeg' }))
  const player = slot.audio = new Audio(slot.url)
  player.preservesPitch = true
  player.playbackRate = speed
  // Use media time even at 0.8x. A new 'playing' event after a pause
  // or a stall resumes the current position, never an artificial zero.
  let frame = null, running = false, started = false
  const live = () => activeSound === slot && slot.audio === player && soundId === slot.id
  const fraction = () => player.duration > 0 && Number.isFinite(player.duration)
    ? Math.max(0, Math.min(1, player.currentTime / player.duration)) : 0
  const paint = () => {
    if (running && live() && !player.paused && !player.ended) slot.progress?.(fraction())
  }
  const tick = () => {
    frame = null
    if (!running || !live() || player.paused || player.ended) return
    paint()
    if (running && live()) frame = requestAnimationFrame(tick)
  }
  slot.stopFrames = () => {
    running = false
    if (frame !== null) cancelAnimationFrame(frame)
    frame = null
  }
  player.onplaying = () => {
    if (!live() || player.paused) return
    started = true
    running = true
    speechLifecycle(slot, 'playing', source, fraction())
    if (running && slot.progress && frame === null) frame = requestAnimationFrame(tick)
  }
  player.onwaiting = () => {
    if (live() && !player.paused)
      speechLifecycle(slot, started ? 'buffering' : 'loading', source, fraction())
  }
  player.onpause = () => {
    if (live() && player.paused && !player.ended && started)
      speechLifecycle(slot, 'paused', source, fraction())
  }
  player.ontimeupdate = paint
  player.onended = () => speechLifecycle(slot, 'ended', source, 1)
  // Bound media startup independently from network and from native TTS.
  let deadline
  const stopped = new Promise((_, reject) => {
    deadline = setTimeout(() => reject(Error('Audio start timed out')), 3200)
  })
  try { await Promise.race([player.play(), stopped]) } finally { clearTimeout(deadline) }
  player.onerror = () => {
    if (live() && slot.replayKey) forget(slot.replayKey)
    speechLifecycle(slot, 'error')
  }
}

export function changeSpeechRate(key, rate) {
  if (!activeSound || activeSound.key !== key || activeSound.synthetic) return false
  // Keep a slow download alive. The eventual player uses the last rate chosen.
  activeSound.speed = rate
  if (activeSound.audio) activeSound.audio.playbackRate = rate
  return true
}

export async function togglePause() {
  const slot = activeSound
  if (!slot) return
  // play() may still be pending when the learner pauses or resumes again.
  // A late rejection from that superseded request must not destroy the new state.
  const intent = slot.intent = Symbol()
  try {
    if (slot.audio) {
      if (slot.audio.paused) return await slot.audio.play()
      return slot.audio.pause()
    } else if (slot.synthetic) {
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume()
        return speechLifecycle(slot, 'playing', slot.source)
      }
      window.speechSynthesis.pause()
    } else return
    speechLifecycle(slot, 'paused', slot.source)
  } catch (error) {
    if (slot.intent !== intent || (error?.name === 'AbortError' && slot.audio?.paused)) return
    if (slot === activeSound && slot.replayKey) forget(slot.replayKey)
    speechLifecycle(slot, 'error')
  }
}

// A browser voice may exist in the menu and never fire any events. Never
// strand a learner behind a loading spinner, or replay an abandoned card.
function nativePlayback(slot, text, preferred, speed) {
  return new Promise((resolve, reject) => {
    const synth = window.speechSynthesis
    const utterance = new SpeechSynthesisUtterance(text)
    let started = false, done = false
    const abort = () => finish(true)
    function finish(ok) {
      if (done) return
      done = true
      clearTimeout(deadline)
      slot.abort.signal.removeEventListener('abort', abort)
      utterance.onstart = utterance.onend = utterance.onerror = null
      if (ok) return resolve()
      slot.synthetic = false
      try { synth.cancel() } catch {}
      reject(Error('Device voice unavailable'))
    }
    // A pause deliberately has no deadline. Only time out waiting for onset.
    const deadline = setTimeout(() => finish(false), 1250)
    slot.abort.signal.addEventListener('abort', abort, { once: true })
    slot.synthetic = true
    utterance.voice = preferred
    utterance.lang = preferred.lang
    utterance.rate = speed * 0.96
    utterance.onstart = () => {
      started = true
      clearTimeout(deadline)
      speechLifecycle(slot, 'playing', '设备本地语音')
    }
    utterance.onend = () => {
      if (!started) return finish(false)
      finish(true)
      speechLifecycle(slot, 'ended', '设备本地语音', 1)
    }
    utterance.onerror = () => {
      if (!started) return finish(false)
      finish(true)
      speechLifecycle(slot, 'error')
    }
    try {
      if (synth.paused) synth.resume()
      synth.speak(utterance)
    } catch { finish(false) }
  })
}

export async function speak(key, text, settings, update, { phrase = false, speed = 1, quiz = false, builtin = true, progress } = {}) {
  silence()
  const slot = activeSound = { key, id: soundId, abort: new AbortController(), update, progress, speed }
  const { accent } = settings
  const sentence = builtin && !quiz ? starterClips?.[accent]?.['s:' + key] : undefined
  if (warmedSentence?.clip !== sentence) warmedSentence = undefined
  const live = () => slot.id === soundId && activeSound === slot
  update('loading')
  async function play(pack, start, end, source, size, digest) {
    if (!live()) return
    const id = [pack, start, end, size].join(':')
    const warm = phrase && digest ? warmedSentence?.bytes : undefined
    if (warm) warmedSentence = undefined
    const bytes = replay.get(id) ?? warm ?? await audioClip(slot.abort.signal, pack, start, end, size, digest)
    if (!live()) return
    try {
      await playClip(slot, bytes, source, slot.speed)
      if (live()) {
        slot.replayKey = id
        remember(id, bytes)
        if (digest && !phrase) warmSentence(sentence)
      }
    } catch (err) {
      if (live()) forget(id)
      slot.stopFrames?.()
      slot.stopFrames = undefined
      if (slot.audio) {
        slot.audio.onplaying = slot.audio.onwaiting = slot.audio.onpause = slot.audio.ontimeupdate = null
        slot.audio.onerror = slot.audio.onended = null
        slot.audio.pause()
      }
      if (slot.url) URL.revokeObjectURL(slot.url)
      slot.audio = slot.url = undefined
      throw err
    }
  }
  // Only public dictionary IDs can address a recording. Custom vocabulary
  // never leaves the device, including when no matching local voice exists.
  async function recorded() {
    const id = (phrase ? 's:' : 'w:') + key
    const fast = starterClips?.[accent]?.[id]
    if (fast) {
      const [pack, start, end, size, digest] = fast
      return play(pack, start, end, '自然语音', size, digest)
    }
    const index = await voiceIndex(accent)
    const part = index.studio?.clips[id]
    if (part) return play(part[2], part[0], part[1], '自然语音', index.studio.packs[part[2]])
    const clip = index.clips[id]
    if (clip?.[2] !== text) throw Error('No recording')
    return play(index.pack, clip[0], clip[1], '自然语音', index.bytes)
  }
  async function basic() {
    if (phrase) {
      const { clips, packs } = await voiceIndex(accent, 'lines')
      const [start, end, pack] = clips[key]
      return play(pack, start, end, '内置合成', packs[pack])
    }
    const index = await audioIndex()
    if (!Object.hasOwn(index, key)) throw Error('Device voice required')
    const [pack, start, end] = index[key][accent]
    return play(pack + '.bin', start, end, '内置合成')
  }
  const voices = (!builtin || (!quiz && settings.voice === 'auto')) ? localVoices(accent) : []
  const chosen = voices.find(v => v.voiceURI === settings.deviceVoice)
  const device = () => nativePlayback(slot, text, chosen || voices[0], slot.speed)
  const routes = []
  if (chosen) routes.push(device)
  if (builtin) routes.push(recorded)
  if (!chosen && voices.length) routes.push(device)
  if (builtin) routes.push(basic)
  for (const route of routes) {
    if (!live()) return
    try { await route(); return } catch (err) {
      if (!live()) return
      if (err?.name === 'NotAllowedError') break
    }
  }
  if (live()) speechLifecycle(slot, 'error')
}
