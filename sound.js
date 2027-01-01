let soundId = 0
let activeSound, ranges
const voiceIndexes = new Map()
// Full-catalog and file:// boots skip the starter index. The build embeds
// just the bounded sentence rows until a richer verified index is available.
let starterClips = globalThis.crypto?.subtle ? /* standalone sentences */ null : undefined
export function setStarterClips(clips) {
  starterClips = clips
}

// Keep a small working set of played public MP3 slices. No player,
// browser voice, user text, object URL or failed download is retained.
const replay = new Map()
let replaySize = 0
// Word and example often share a studio pack. Keep only the most recently
// played verified pack, only if it fits alongside the existing replay set.
const replayLimit = 1536 * 1024
let lastPack, replayEpoch = 0
// The file:// build encodes each slice as a data URI for WebKit. Keep only
// the most recent successful one, charged against the same replay budget.
// A web blob: URL belongs to one player and is never reused.
let localReplay
let shortcutPack
// A speculative sentence gets one slot and cannot evict a replay until played.
let pendingSentence, warmedSentence
export function clearReplay() {
  replayEpoch++
  lastPack = undefined
  localReplay = undefined
  shortcutPack = undefined
  pendingSentence?.request.abort()
  warmedSentence = undefined
  replay.clear()
  replaySize = 0
  // Settings waits for any in-flight write before deleting the disk cache.
  return sentenceWrite
}
function forget(id) {
  const bytes = replay.get(id)
  if (bytes) {
    if (localReplay?.bytes === bytes) localReplay = undefined
    replaySize -= bytes.byteLength
    replay.delete(id)
  }
}
function invalidate(id) {
  forget(id)
  if (lastPack && id.startsWith(lastPack.name + ':')) lastPack = undefined
}
function remember(id, bytes, pack, url) {
  forget(id)
  replay.set(id, bytes)
  replaySize += bytes.byteLength
  while (replay.size > 24 || replaySize > replayLimit) forget(replay.keys().next().value)
  if (pack) lastPack = pack
  if (lastPack && replaySize + lastPack.buffer.byteLength > replayLimit) lastPack = undefined
  const used = replaySize + (lastPack?.buffer.byteLength ?? 0)
  localReplay = typeof url === 'string' && url.startsWith('data:audio/mpeg;base64,') &&
    replay.has(id) && used + 2 * url.length <= replayLimit ? { bytes, url } : undefined
}

export function silence() {
  stopSound()
}

// Only recordings have a media clock. Device speech has start/end events.
export function speechTime() {
  return activeSound?.audio?.currentTime
}

// Only used at the stall deadline. A full progress bar alone does not
// establish that the player is waiting to dispatch the final event.
export function speechEnding() {
  const media = activeSound?.audio
  if (!media || media.error || media.seeking) return false
  if (media.ended) return true
  return !media.paused && media.readyState >= 2 && Number.isFinite(media.duration) &&
    media.currentTime > 0 && Math.abs(media.duration - media.currentTime) <= .04
}

function stopSound(keep) {
  soundId++
  if (pendingSentence !== keep) pendingSentence?.request.abort()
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
async function boundedAsset(path, signal, wait, range, prefetchBytes, slice) {
  const control = new AbortController()
  const stop = () => control.abort()
  if (signal?.aborted) stop()
  signal?.addEventListener('abort', stop, { once: true })
  let timer = setTimeout(stop, wait)
  let deadline
  try {
    const headers = path.endsWith('.bin') ? { 'X-Yaji-Playback': '1' } : {}
    if (range) headers.Range = range
    const priority = prefetchBytes ? 'low' : signal ? 'high' : 'auto'
    const response = await fetch(path, { signal: control.signal, headers, priority })
    if (prefetchBytes && (response.status !== (range ? 206 : 200) || Number(response.headers.get('Content-Length')) !== prefetchBytes)) {
      control.abort()
      throw Error('Sentence range unavailable')
    }
    if (!response.ok) throw Error('Audio unavailable')
    if (!response.body) return await response.arrayBuffer()
    const reader = response.body.getReader()
    // If Range was ignored, stop at the end of the verified slice.
    // The caller checks the clip digest before playback. Never accept
    // an arbitrary prefix as a complete offline pack.
    const prefix = response.status === 200 && slice
    if (prefix) deadline = setTimeout(stop, 8000)
    if (prefix && slice.shortcut) {
      // Keep the original stream as a fallback for partial deployments.
      const bytes = await slice.shortcut(control.signal).catch(() => null)
      if (bytes) {
        reader.cancel().catch(() => {})
        return bytes
      }
    }
    const chunks = []
    let received = 0
    while (true) {
      clearTimeout(timer)
      timer = setTimeout(stop, wait)
      const { value, done } = await reader.read()
      if (done) return new Blob(chunks).arrayBuffer()
      received += value.byteLength
      if (prefetchBytes && received > prefetchBytes) {
        control.abort()
        throw Error('Oversized sentence')
      }
      chunks.push(value)
      if (prefix && received >= slice.end) {
        reader.cancel().catch(() => {})
        return new Blob(chunks).slice(slice.offset, slice.end).arrayBuffer()
      }
    }
  } finally {
    clearTimeout(timer)
    clearTimeout(deadline)
    signal?.removeEventListener('abort', stop)
  }
}
// Only before an offline shell takes control. The full index remains
// authoritative for downloads, older clients and offline.
const recordingPages = /* recording pages */ null
const recentPages = new Map()
function pageSlot(key) {
  let n = 0
  for (let i=0; i<key.length; i++) n = (n * 31 + key.charCodeAt(i)) % 32
  return n
}
async function shortRecording(key, id, accent, signal) {
  if (!recordingPages || !globalThis.crypto?.subtle || navigator.serviceWorker?.controller ||
      navigator.onLine === false || voiceIndexes.has('voice-' + accent)) return
  const slot = pageSlot(key)
  const hash = recordingPages[accent]?.[slot]
  if (!hash) return
  let page = recentPages.get(hash)
  if (!page) {
    const bytes = await boundedAsset('./data/audio-map-' + accent + '-' + slot + '-' +
      hash.slice(0,16) + '.json', signal, 1400)
    if (signal.aborted || await recordingHash(bytes) !== hash || signal.aborted) return
    page = JSON.parse(new TextDecoder().decode(bytes))
    if (recentPages.size >= 4) recentPages.delete(recentPages.keys().next().value)
    recentPages.set(hash, page)
  }
  return Object.hasOwn(page,id) ? page[id] : undefined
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

async function recordingHash(bytes) {
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))
  return Array.from(hash, n => n.toString(16).padStart(2, '0')).join('')
}

const canFetchRange = () => !navigator.serviceWorker?.controller

// The same scope and content-addressed keys survive shell upgrades.
let sentenceWrite = Promise.resolve()
function storePlayedSentence(digest, length, bytes) {
  if (!navigator.serviceWorker?.controller || length <= 0 || length > 32768 ||
      bytes.byteLength !== length || !/^[a-f0-9]{64}$/.test(digest)) return
  const epoch = replayEpoch
  sentenceWrite = sentenceWrite.then(async () => {
    const scope = new URL('./', location.href).href
    const url = new URL('data/start-' + digest + '.mp3', scope).href
    if (await recordingHash(bytes) !== digest || epoch !== replayEpoch) return
    const cache = await caches.open('vocabulary-garden:' + scope + ':sentences-v1')
    if (epoch !== replayEpoch) return
    await cache.put(url, new Response(bytes, {
      headers: { 'Content-Type': 'audio/mpeg', 'Content-Length': String(bytes.byteLength) },
    }))
    // FIFO, at most 24 x 32 KiB. Do not read every recording on each play.
    const keys = await cache.keys()
    for (const key of keys.slice(0, -24)) await cache.delete(key)
  }).catch(() => {
    // Quota and interrupted writes cannot interrupt the current playback.
  })
}

async function audioClip(signal, pack, offset, end, length, digest, prefetch = false, standalone = false) {
  const path = './data/' + pack
  async function verified(clip) {
    return clip.byteLength === end - offset && await recordingHash(clip) === digest
  }
  async function shortcut(parent) {
    const bytes = await boundedAsset('./data/start-' + digest + '.mp3', parent, 1800,
      undefined, prefetch ? end - offset : undefined)
    if (!await verified(bytes) || parent.aborted) return null
    if (!prefetch && epoch === replayEpoch) shortcutPack = pack
    return bytes
  }
  const epoch = replayEpoch
  // A controlling worker may serve the whole pack even for a Range request.
  if (digest && standalone && !canFetchRange()) {
    const bytes = await shortcut(signal).catch(() => null)
    if (signal?.aborted) throw signal.reason
    if (bytes) return { bytes }
    if (prefetch) return
  }
  // Before the offline worker takes over, request just the original MP3
  // slice. Some static servers ignore Range and return the entire pack.
  if (digest && canFetchRange()) {
    // After this pack ignored Range and a verified MP3 worked, avoid
    // downloading its prefix again for each subsequent sentence.
    const direct = standalone && !prefetch && shortcutPack === pack
    if (direct) {
      const bytes = await shortcut(signal).catch(() => null)
      if (signal.aborted) throw signal.reason
      if (bytes) return { bytes }
      if (shortcutPack === pack) shortcutPack = undefined
    }
    try {
      const bytes = await boundedAsset(path, signal, 4800, 'bytes=' + offset + '-' + (end - 1),
        prefetch ? end - offset : undefined, { offset, end, shortcut: standalone && !direct && shortcut })
      const clip = bytes.byteLength === length ? bytes.slice(offset, end) : bytes
      if (await verified(clip)) return { bytes: clip }
    } catch (error) {
      if (signal.aborted) throw error
      // A stalled stream must not start a second full transfer or switch
      // voices. Leave the original recording available for manual retry.
      if (!prefetch && (error.name === 'AbortError' || error.name === 'TypeError'))
        throw Object.assign(Error('录音加载中断'), { retryRecording:true })
    }
  }
  if (prefetch) return
  // The starter range path above has its own per-clip integrity checks.
  // Only reuse complete studio files matching tools/pages.mjs and sw.js.
  const match = !digest && length > 0 && length <= 180000 && globalThis.crypto?.subtle &&
    /^garden-(?:us|gb)-([a-f0-9]{16})\.bin$/.exec(pack)
  const hit = match && lastPack?.name === pack && lastPack.buffer.byteLength === length
  const buffer = hit ? lastPack.buffer :
    await boundedAsset(path, signal, pack.startsWith('garden-') ? 2100 : 4800)
  if (buffer.byteLength < end || (length && buffer.byteLength !== length))
    throw Error('Incomplete audio pack')
  if (match && !hit && !(await recordingHash(buffer)).startsWith(match[1]))
    throw Error('Invalid recording')
  const clip = buffer.slice(offset, end)
  if (digest && !await verified(clip)) throw Error('Invalid recording')
  return { bytes: clip, pack: match && { name: pack, buffer } }
}

// Share one speculative slot with word playback. Dictation can also use
// a standalone verified slice after the offline worker takes control.
export function prepareDictation(key, accent) {
  return warmSentence(starterClips?.[accent]?.['s:' + key], true)
}

function warmSentence(clip, dictation = false) {
  if (!clip || warmedSentence?.clip === clip || navigator.connection?.saveData) return
  const [pack, start, end, size, digest, standalone] = clip
  if (!canFetchRange() && !(dictation && standalone)) return
  const id = [pack, start, end, size].join(':')
  if (!digest || replay.has(id) || end - start > 32768) return
  pendingSentence?.request.abort()
  const request = new AbortController()
  const warm = pendingSentence = { clip, request, dictation }
  warmedSentence = undefined
  warm.ready = audioClip(request.signal, pack, start, end, size, digest, true, standalone)
    .then(result => {
      if (result && !request.signal.aborted) warmedSentence = { clip, bytes: result.bytes, request }
    }).catch(() => {
      // Interrupted or unavailable. A deliberate tap uses the normal player.
    }).finally(() => {
      if (pendingSentence === warm) pendingSentence = undefined
    })
  return () => {
    request.abort()
    if (warmedSentence?.request === request) warmedSentence = undefined
  }
}

function speechLifecycle(slot, state, source, value = 0) {
  if (slot.id !== soundId || slot !== activeSound) return
  if (state !== 'playing') slot.stopFrames?.()
  if (source) slot.source = source
  // A completion callback can start another clip. Retire this one first.
  if (state === 'ended' || state === 'error') {
    if (slot.url) URL.revokeObjectURL(slot.url)
    activeSound = undefined
  }
  slot.update(state, source, value)
}

// Some embedded players expose a read-only or fixed playbackRate. Keep
// their original player and position instead of trying a different voice.
function setMediaSpeed(slot, speed) {
  const player = slot.audio
  try { player.playbackRate = speed } catch {}
  const accepted = player.playbackRate
  slot.speed = Number.isFinite(accepted) && accepted > 0 ? accepted : 1
  if (slot.speed !== speed) slot.onRateFallback?.(slot.speed)
}

function mediaFraction(player) {
  return player.duration > 0 && Number.isFinite(player.duration)
    ? Math.max(0, Math.min(1, player.currentTime / player.duration)) : 0
}

async function playClip(slot, bytes, source, speed, onStart) {
  if (slot.id !== soundId) return
  slot.url = localReplay?.bytes === bytes ? localReplay.url :
    URL.createObjectURL(new Blob([bytes], { type: 'audio/mpeg' }))
  // Keep one user-started media element for the same three-pass exercise.
  // Only the ended -> gap -> next pass path carries the handle. Never share
  // it with other sentences, dialogs, interruptions or explicit retries.
  const sequence = slot.sequence
  const player = slot.audio = sequence?.player || new Audio(slot.url)
  if (sequence?.player) {
    player.onplaying = player.onwaiting = player.onpause = player.ontimeupdate = null
    player.onerror = player.onended = null
    // Start a fresh media timeline even for the same portable data URL.
    // Seeking from the previous end can race play() in WebKit.
    player.src = slot.url
  }
  if (sequence) sequence.player = player
  try { player.preservesPitch = true } catch {}
  setMediaSpeed(slot, speed)
  // Use media time even at 0.8x. A new 'playing' event after a pause
  // or a stall resumes the current position, never an artificial zero.
  let frame = null, running = false, started = false
  const live = () => activeSound === slot && slot.audio === player && soundId === slot.id
  const fraction = () => mediaFraction(player)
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
    onStart?.()
    onStart = undefined
    started = true
    running = true
    speechLifecycle(slot, 'playing', source, fraction())
    if (running && slot.progress && frame === null) frame = requestAnimationFrame(tick)
  }
  let startupWaiting = false
  player.onwaiting = () => {
    if (live() && !player.paused) {
      if (!started) startupWaiting = true
      speechLifecycle(slot, started ? 'buffering' : 'loading', source, fraction())
    }
  }
  player.onpause = () => {
    if (live() && player.paused && !player.ended && started)
      speechLifecycle(slot, 'paused', source, fraction())
  }
  player.ontimeupdate = paint
  const requestedAt = sequence && performance.now()
  player.onended = () => {
    if (!live()) return
    // WebKit can deliver the old end just before restarting at zero.
    // Keep the progress watchdog active until real playback or interruption.
    if (sequence && Number.isFinite(player.duration) &&
        performance.now() - requestedAt < player.duration * 500 / slot.speed) return
    speechLifecycle(slot, 'ended', source, 1)
  }
  // Bound media startup independently from network and from native TTS.
  let deadline
  const stopped = new Promise((_, reject) => {
    const timeout = () => reject(Error('Audio start timed out'))
    // When a sentence is already waiting for its local decoder, switching
    // sources discards the pending play and may lose WebKit activation.
    // Allow one short grace period. A rejected play still fails immediately.
    deadline = setTimeout(() => {
      if (slot.progress && startupWaiting && !started && live() && !player.error && !player.paused)
        deadline = setTimeout(timeout, 1600)
      else timeout()
    }, 3200)
  })
  try { await Promise.race([player.play(), stopped]) } finally { clearTimeout(deadline) }
  player.onerror = () => {
    if (live() && slot.replayKey) invalidate(slot.replayKey)
    speechLifecycle(slot, 'error')
  }
}

export function changeSpeechRate(key, rate) {
  if (!activeSound || activeSound.key !== key || activeSound.synthetic) return false
  // Keep a slow download alive. The eventual player uses the last rate chosen.
  activeSound.speed = rate
  if (activeSound.audio) setMediaSpeed(activeSound, rate)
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
    if (error?.name === 'NotAllowedError') {
      // A refused resume leaves the paused recording usable on the next tap.
      if (slot.audio?.paused && !slot.audio.ended)
        return speechLifecycle(slot, 'paused', error.name, mediaFraction(slot.audio))
      return speechLifecycle(slot, 'error', error.name)
    }
    if (slot === activeSound && slot.replayKey) invalidate(slot.replayKey)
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
    // The device voice uses its existing 0.96 baseline. Rate is relative
    // to that baseline so changing to 1× preserves the normal voice.
    try { utterance.rate = speed * 0.96 }
    catch { slot.speed = 1; slot.onRateFallback?.(1) }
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

export async function speak(key, text, settings, update, { phrase = false, speed = 1, quiz = false, builtin = true, progress, onRateFallback, sequence } = {}) {
  const { accent } = settings
  const sentence = builtin && !quiz ? starterClips?.[accent]?.['s:' + key] : undefined
  const preparing = phrase && pendingSentence?.dictation && pendingSentence.clip === sentence &&
    !pendingSentence.request.signal.aborted ? pendingSentence : undefined
  stopSound(preparing)
  const epoch = replayEpoch
  const slot = activeSound = { key, id: soundId, abort: new AbortController(), update, progress, speed, onRateFallback, sequence }
  if (warmedSentence?.clip !== sentence) warmedSentence = undefined
  const live = () => slot.id === soundId && activeSound === slot
  update('loading')
  async function play(pack, start, end, source, size, digest, standalone = false) {
    if (!live()) return
    const id = [pack, start, end, size].join(':')
    if (preparing && digest) {
      await preparing.ready
      if (!live()) return
    }
    const warm = phrase && digest ? warmedSentence?.bytes : undefined
    if (warm) warmedSentence = undefined
    const cached = replay.get(id) ?? warm
    // Preserve the pack route for ordinary controlled word taps and file://.
    const shortcut = standalone && (canFetchRange() || phrase && navigator.serviceWorker?.controller)
    const recording = cached ? { bytes: cached } :
      await audioClip(slot.abort.signal, pack, start, end, size, digest, false, shortcut)
    if (!live()) return
    try {
      const persist = phrase && standalone && digest ? () => {
        if (epoch === replayEpoch) storePlayedSentence(digest, end - start, recording.bytes)
      } : undefined
      await playClip(slot, recording.bytes, source, slot.speed, persist)
      if (live() && epoch === replayEpoch) {
        slot.replayKey = id
        remember(id, recording.bytes, recording.pack, slot.url)
        if (digest && !phrase) warmSentence(sentence)
      }
    } catch (err) {
      // A manual retry can reuse verified bytes even if the browser blocked
      // the very first play. Respect cache clears while play() was pending.
      if (live() && epoch === replayEpoch) {
        if (err?.name !== 'NotAllowedError') invalidate(id)
        else if (warm || (!cached && (digest || recording.pack))) remember(id, recording.bytes, recording.pack, slot.url)
      }
      if (slot.sequence) slot.sequence.player = null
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
      const [pack, start, end, size, digest, standalone] = fast
      return play(pack, start, end, '自然语音', size, digest, standalone)
    }
    if (recordingPages) {
      let row
      try { row = await shortRecording(key, id, accent, slot.abort.signal) }
      catch { if (!live()) return }
      if (!live()) return
      if (row && (row.length === 4 || row[5] === text))
        return play(row[0], row[1], row[2], '自然语音', row[3], row[4])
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
      if (err?.name === 'NotAllowedError') return speechLifecycle(slot, 'error', err.name)
      if (err?.retryRecording) break
    }
  }
  if (live()) speechLifecycle(slot, 'error')
}
