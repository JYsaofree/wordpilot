const cacheName = 'vocabulary-garden-20261224-v5'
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
  'assets/bud.png',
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
self.addEventListener('install', (event) =>
  event.waitUntil(caches.open(cacheName).then((c) => c.addAll(shell))),
)
self.addEventListener('activate', (event) =>
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) {
        if (key.startsWith('vocabulary-garden-') && key !== cacheName) await caches.delete(key)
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
      const cache = await caches.open(cacheName)
      const hit = await cache.match(request, { ignoreSearch: true })
      if (hit) return hit
      const response = await fetch(request)
      if (response.ok && request.url.endsWith('.bin')) await cache.put(request, response.clone())
      return response
    })(),
  )
})
