// Retire the v37 worker at the former site root. Yaji owns a narrower scope.
self.addEventListener('install', (event) => event.waitUntil(self.skipWaiting()))
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      await caches.delete('wordpilot-v37.0.0-pwa-0b965fd4c4')
      await self.registration.unregister()
    })(),
  )
})
