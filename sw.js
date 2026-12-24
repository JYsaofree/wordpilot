const prefix = 'vocabulary-garden:' + self.registration.scope + ':'
const cacheName = prefix + 'app-v6'
// Keep downloaded speech across UI releases. Bump only when rebuilding the packs.
const audioCache = prefix + 'audio-v1'
const shell = [
  './',
  'index.html',
  'style.css',
  'app.js',
  'engine.js',
  'sound.js',
  'storage.js',
  'manifest.webmanifest',
  'data/words.json',
  'data/uk.tsv',
  'data/audio.json',
  'assets/meadow.webp',
  'assets/night.webp',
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
self.addEventListener('install', (event) => {
  const requests = shell.map((path) => new Request(path, { cache: 'reload' }))
  event.waitUntil(caches.open(cacheName).then((cache) => cache.addAll(requests)))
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
self.addEventListener('activate', (event) =>
  event.waitUntil(
    (async () => {
      await migrateSpeech().catch(() => console.warn('旧版离线语音未能全部迁移，请重新下载'))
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
      if (speech && response.status === 200) await cache.put(request, response.clone())
      return response
    })(),
  )
})
