let soundId = 0
let activeSound, ranges
const voiceIndexes = new Map()

export function silence() {
  soundId++
  if (!activeSound) return
  const { audio, url, abort, update, synthetic } = activeSound
  activeSound = undefined
  abort.abort()
  audio?.pause()
  if (url) URL.revokeObjectURL(url)
  if (synthetic) window.speechSynthesis?.cancel()
  update('idle')
}

function loadAudioJson(name) {
  return fetch('./data/' + name + '.json').then((r) => {
    if (!r.ok) throw Error('Audio index unavailable')
    return r.json()
  })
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
  return (window.speechSynthesis?.getVoices() || [])
    .filter((voice) => voice.localService && voice.lang.replace('_', '-').toLowerCase() === locale)
    .sort((a, b) => Number(/enhanced|natural|premium/i.test(b.name)) -
      Number(/enhanced|natural|premium/i.test(a.name)) || a.name.localeCompare(b.name))
}

async function audioClip(slot, pack, offset, end, length) {
  const response = await fetch('./data/' + pack, { signal: slot.abort.signal })
  if (!response.ok) throw Error('Audio pack unavailable')
  const buffer = await response.arrayBuffer()
  if (buffer.byteLength < end || (length && buffer.byteLength !== length))
    throw Error('Incomplete audio pack')
  return buffer.slice(offset, end)
}

function speechLifecycle(slot, state, source, value = 0) {
  if (slot.id !== soundId) return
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
  player.onplaying = () => speechLifecycle(slot, 'playing', source)
  player.onwaiting = () => speechLifecycle(slot, 'loading', source)
  player.ontimeupdate = () =>
    !player.paused && speechLifecycle(slot, 'playing', source, player.duration ? player.currentTime / player.duration : 0)
  player.onended = () => speechLifecycle(slot, 'ended', source, 1)
  await player.play()
  player.onerror = () => speechLifecycle(slot, 'error')
}

export function changeSpeechRate(key, rate) {
  if (activeSound?.key === key && activeSound.audio) {
    activeSound.audio.playbackRate = rate
    return true
  }
  return false
}

export async function togglePause() {
  const slot = activeSound
  if (!slot) return
  try {
    if (slot.audio) {
      if (slot.audio.paused) return await slot.audio.play()
      slot.audio.pause()
    } else if (slot.synthetic) {
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume()
        return speechLifecycle(slot, 'playing', slot.source)
      }
      window.speechSynthesis.pause()
    } else return
    speechLifecycle(slot, 'paused', slot.source)
  } catch {
    speechLifecycle(slot, 'error')
  }
}

export async function speak(key, text, settings, update, { phrase = false, speed = 1, quiz = false, preview = false } = {}) {
  silence()
  const slot = activeSound = { key, id: soundId, abort: new AbortController(), update }
  const { accent } = settings
  update('loading')
  async function play(pack, start, end, source, size) {
    if (slot.id !== soundId) return
    const bytes = await audioClip(slot, pack, start, end, size)
    try {
      await playClip(slot, bytes, source, speed)
    } catch (err) {
      slot.audio?.pause()
      if (slot.url) URL.revokeObjectURL(slot.url)
      slot.audio = slot.url = undefined
      throw err
    }
  }
  async function fallback() {
    if (slot.id !== soundId) return
    try {
      if (preview) throw Error('Voice unavailable')
      if (phrase) {
        const { clips, packs } = await voiceIndex(accent, 'lines')
        const [start, end, pack] = clips[key]
        await play(pack, start, end, '内置合成', packs[pack])
      } else {
        const index = await audioIndex()
        if (!Object.hasOwn(index, key)) throw Error('Device voice required')
        const [pack, start, end] = index[key][accent]
        await play(pack + '.bin', start, end, '内置合成')
      }
    } catch {
      speechLifecycle(slot, 'error')
    }
  }
  const voices = !quiz && (settings.voice === 'auto' || preview) ? localVoices(accent) : []
  const chosen = voices.find((v) => v.voiceURI === settings.deviceVoice)
  if (!quiz && !chosen && !preview && settings.voice === 'auto') {
    try {
      const index = await voiceIndex(accent)
      const clip = index.clips[(phrase ? 's:' : 'w:') + key]
      if (clip?.[2] === text) {
        await play(index.pack, clip[0], clip[1], '神经合成', index.bytes)
        return
      }
    } catch {
      if (slot.id !== soundId) return
    }
  }
  if (slot.id !== soundId) return
  const preferred = chosen || voices[0]
  if (!preferred) return fallback()
  try {
    const synth = window.speechSynthesis
    const utterance = new SpeechSynthesisUtterance(text)
    slot.synthetic = true
    utterance.voice = preferred
    utterance.lang = preferred.lang
    utterance.rate = speed * 0.93
    utterance.onstart = () => speechLifecycle(slot, 'playing', '设备本地语音')
    utterance.onend = () => speechLifecycle(slot, 'ended', '设备本地语音', 1)
    utterance.onerror = fallback
    if (synth.paused) synth.resume()
    synth.speak(utterance)
  } catch {
    await fallback()
  }
}
