const prefix = 'vocabulary-garden:' + self.registration.scope + ':'
const cacheName = prefix + 'app-v32brook1voice'
// A changed pack must receive a new filename. The other downloads stay valid.
const audioCache = prefix + 'audio-v1'
const shell = [
  './',
  'index.html',
  'style.css',
  'app.js',
  'tide.js',
  'buddy.js',
  'appearance.js',
  'engine.js',
  'sound.js',
  'storage.js',
  'cloud/panel.mjs',
  'cloud/profile.mjs',
  'cloud/auth.mjs',
  'cloud/access.mjs',
  'cloud/project.mjs',
  'cloud/rpc.mjs',
  'cloud/sync.mjs',
  'cloud/vendor/supabase.js',
  'manifest.webmanifest',
  'data/words.json',
  'data/uk.tsv',
  'data/audio.json',
  'data/voice-us.json',
  'data/voice-gb.json',
  'data/lines-us.json',
  'data/lines-gb.json',
  'assets/field.webp',
  'assets/moon.webp',
  'assets/DMSerifText.woff2',
  'assets/Nunito.woff2',
  'assets/bud.png',
  'assets/covers.webp',
  'assets/mark.png',
  'assets/pwa192.png',
  'assets/pwa512.png',
  'assets/icons.svg',
  'assets/budRegular.woff2',
  'assets/budBold.woff2',
  'assets/spell.png',
  'assets/listen.png',
  'assets/random.png',
  'assets/errors.png',
  'assets/blank.png',
  'SOURCES.md',
]
// Keep offline access for listeners who already cached these two British packs.
// An interrupted exchange must leave the previous release in charge.
const voiceUpdates = {
  "garden-gb-315dd4ae3fff85ac.bin": [
    "garden-gb-526fbc6be71351b2.bin",
    "526fbc6be71351b2361e6f31815ffb14ca12fd3de3f2b583e697ce1f5115b050"
  ],
  "garden-gb-f03f85621f5594a9.bin": [
    "garden-gb-15039f9043027db7.bin",
    "15039f9043027db7b9c62d64dcd8c07f25086b52f3d1227a693edb163079e61a"
  ]
}
async function prepareEnglishUpdates() {
  if (!(await caches.has(audioCache))) return
  const audio = await caches.open(audioCache)
  for (const [old, [next, expected]] of Object.entries(voiceUpdates)) {
    if (!(await audio.match('data/' + old, {ignoreSearch:true}))) continue
    const path = 'data/' + next
    const matches = async response => {
      if (response?.status !== 200) return false
      const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', await response.clone().arrayBuffer()))
      return Array.from(digest,b => b.toString(16).padStart(2,'0')).join('') === expected
    }
    if (await matches(await audio.match(path))) continue
    const response = await fetch(path, {cache:'reload'})
    if (!await matches(response)) throw new Error('Incomplete speech update')
    await audio.put(path, response)
  }
}
self.addEventListener('install', (event) => {
  // A previous release may still be in the CDN while its replacement rolls out.
  const changed = new Set(['./', 'index.html', 'style.css', 'appearance.js', 'app.js', 'sound.js', 'data/voice-us.json', 'data/voice-gb.json', 'tide.js', 'buddy.js', 'cloud/panel.mjs', 'cloud/profile.mjs', 'cloud/access.mjs'])
  const requests = shell.map((path) =>
    new Request(changed.has(path) ? path + '?v=32brook1voice' : path, { cache: 'reload' }),
  )
  // Only activate a complete bundle. Existing pages keep their in-memory state.
  event.waitUntil(caches.open(cacheName).then((cache) => cache.addAll(requests)).then(prepareEnglishUpdates).then(() => self.skipWaiting()))
})
async function migrateSpeech() {
  // The v2 preview stored the same packs in a single, unscoped cache.
  const legacy = 'vocabulary-garden-20261224-v5'
  if (!(await caches.has(legacy))) return
  const old = await caches.open(legacy)
  const audio = await caches.open(audioCache)
  for (const request of await old.keys()) {
    if (!request.url.startsWith(self.registration.scope)) continue
    if (request.url.endsWith('.bin')) {
      const response = await old.match(request)
      if (response) await audio.put(request, response)
    }
    await old.delete(request)
  }
  if (!(await old.keys()).length) await caches.delete(legacy)
}
async function refreshSpeech() {
  if (!(await caches.has(audioCache))) return
  const audio = await caches.open(audioCache)
  const oldFiles = await audio.keys()
  const current = await caches.open(cacheName)
  const index = await (await current.match('data/audio.json')).json()
  const packs = new Set(Object.values(index).flatMap((entry) => [entry.us[0], entry.gb[0]]))
  const available = new Set(oldFiles.map((request) => request.url.split('/').pop().split('.')[0]))
  // Only extend a complete v2 download. Other users fetch new packs on demand.
  const complete = ['us', 'gb'].every((locale) =>
    Array.from({ length: 28 }, (_, i) => locale + i).every((name) => available.has(name)),
  )
  if (complete) {
    const added = [...packs].filter((name) => !available.has(name))
    await audio.addAll(
      added.map((name) => new Request('data/' + name + '.bin', { cache: 'reload' })),
    )
  }
  for (const accent of ['us', 'gb']) {
    const voice = await (await current.match('data/voice-' + accent + '.json', { ignoreSearch: true })).json()
    const lines = await (await current.match('data/lines-' + accent + '.json')).json()
    for (const name of [voice.pack, ...Object.keys(voice.studio?.packs || {}), ...Object.keys(lines.packs)]) packs.add(name.slice(0, -4))
  }
  for (const name of Object.keys(voiceUpdates)) packs.add(name.slice(0,-4))
  for (const request of oldFiles) {
    if (!packs.has(request.url.split('/').pop().split('.')[0])) await audio.delete(request)
  }
}
self.addEventListener('activate', (event) =>
  event.waitUntil(
    (async () => {
      await migrateSpeech().catch(() => console.warn('旧版离线语音未能全部迁移，请重新下载'))
      await refreshSpeech().catch(() => console.warn('新增语音包稍后可在设置中下载'))
      for (const key of await caches.keys()) {
        if (key.startsWith(prefix) && key !== cacheName && key !== audioCache)
          await caches.delete(key)
      }
      await self.clients.claim()
    })(),
  ),
)
self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return
  event.respondWith(
    (async () => {
      const speech = new URL(request.url).pathname.endsWith('.bin')
      const cache = await caches.open(speech ? audioCache : cacheName)
      const hit = await cache.match(request, { ignoreSearch: true })
      if (hit) return hit
      const response = await fetch(request, speech ? { cache: 'reload' } : {})
      if (speech && response.status === 200) {
        // Do not poison the offline cache if a rollout returns a partial file
        // or a successful HTML response in place of a recording.
        const garden = /\/garden-(?:us|gb)-([a-f0-9]{16})\.bin$/.exec(new URL(request.url).pathname)
        if (garden) {
          const data = await response.clone().arrayBuffer()
          const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', data))
          const prefix = [...digest.slice(0,8)].map(x => x.toString(16).padStart(2,'0')).join('')
          if (prefix !== garden[1]) return Response.error()
        }
        try {
          await cache.put(request, response.clone())
        } catch {
          // A full device can still play the live response.
        }
      }
      return response
    })(),
  )
})
