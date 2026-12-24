let token = 0,
  audio,
  url,
  ranges
export function silence() {
  token++
  speechSynthesisSafe()?.cancel()
  audio?.pause()
  if (url) URL.revokeObjectURL(url)
}
function speechSynthesisSafe() {
  return window.speechSynthesis
}
export async function audioIndex() {
  ranges ||= await fetch('./data/audio.json').then((r) => r.json())
  return ranges
}
export async function speak(k, w, s, notify) {
  silence()
  const id = token
  const lang = s.accent === 'us' ? 'en-US' : 'en-GB'
  const synth = speechSynthesisSafe()
  const voices = synth
    ?.getVoices()
    .filter((v) => v.lang.replace('_', '-') === lang && v.localService)
  if (s.voice === 'auto' && voices?.length) {
    const u = new SpeechSynthesisUtterance(w)
    u.lang = lang
    u.voice = voices[0]
    u.rate = 0.88
    u.onerror = () => {
      if (id === token) bundled()
    }
    synth.speak(u)
  } else await bundled()
  async function bundled() {
    try {
      await audioIndex()
      if (!Object.hasOwn(ranges, k)) {
        if (id === token) notify('自定义词需要设备安装对应的英语语音，并选择自动发音')
        return
      }
      const [pack, start, end] = ranges[k][s.accent]
      const buffer = await fetch('./data/' + pack + '.bin').then((r) => r.arrayBuffer())
      if (id !== token) return
      url = URL.createObjectURL(new Blob([buffer.slice(start, end)], { type: 'audio/mpeg' }))
      audio = new Audio(url)
      await audio.play()
    } catch {
      if (id === token) notify('请点按重播，或联网下载离线语音包')
    }
  }
}
