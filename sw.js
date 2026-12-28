const prefix = 'vocabulary-garden:' + self.registration.scope + ':'
const cacheName = prefix + 'app-v33yaji1'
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
// Preload replacements only for voice packs a learner already downloaded.
// Wait for all active loads if any pack fails. The current worker stays active.
const voiceUpdates = {
  "garden-gb-315dd4ae3fff85ac.bin": [
    "garden-gb-526fbc6be71351b2.bin",
    "526fbc6be71351b2361e6f31815ffb14ca12fd3de3f2b583e697ce1f5115b050"
  ],
  "garden-gb-f03f85621f5594a9.bin": [
    "garden-gb-15039f9043027db7.bin",
    "15039f9043027db7b9c62d64dcd8c07f25086b52f3d1227a693edb163079e61a"
  ],
  "garden-gb-05ce0e78eb78474a.bin": [
    "garden-gb-5857a054d5ccac35.bin",
    "5857a054d5ccac35cea49cf52082ba4dfae21fb1e5c374de0d9f0ee0b9ec8baf"
  ],
  "garden-gb-1666bf9edf304cc8.bin": [
    "garden-gb-f6f9065e14a25241.bin",
    "f6f9065e14a25241751fe7e824dc6d8ffcc4c5c63d085eef405e16a79822a2be"
  ],
  "garden-gb-2603df617e82e0dc.bin": [
    "garden-gb-daf219e29fb313fc.bin",
    "daf219e29fb313fcca4e2ef6d7024f8f189ad9c10aeb7fe5e51bf95c7cce9df4"
  ],
  "garden-gb-2e4b348eadb9a8e9.bin": [
    "garden-gb-1b745526d7030b02.bin",
    "1b745526d7030b02886d9f632ac34e219238a24b438c608b94e0f1e2a2bc191b"
  ],
  "garden-gb-331446d496129ca4.bin": [
    "garden-gb-01bab0a2ea55f343.bin",
    "01bab0a2ea55f3435845c910c8cc9e236c6a663bccd438474949579807b3cfa4"
  ],
  "garden-gb-425b8686540195bb.bin": [
    "garden-gb-d3e281e7da23227e.bin",
    "d3e281e7da23227ec40f5d470e487714dba8c8d24c07b3798a89b703d4056230"
  ],
  "garden-gb-43f4afc1d4765950.bin": [
    "garden-gb-d72e23214e806505.bin",
    "d72e23214e8065055001fbab9e458d9c88c4f2a21368e310f3a5c01fa6ea64ef"
  ],
  "garden-gb-44702557d2346c41.bin": [
    "garden-gb-41254486a871c6ac.bin",
    "41254486a871c6aca39cc4683062492be73383d9edf3d645f800d92261dab8bf"
  ],
  "garden-gb-46c26b9e10c7359d.bin": [
    "garden-gb-01c2a7e4c2aebc5b.bin",
    "01c2a7e4c2aebc5b4c06ab2f7eea685401bbbb09a0e15ae8a958fee4f18e4021"
  ],
  "garden-gb-4bdc4fe5c500e272.bin": [
    "garden-gb-ab770757a36a1e5d.bin",
    "ab770757a36a1e5d50f54d4a4bfb09d5d831bc818ce711b3a4e4f16d7cda3610"
  ],
  "garden-gb-4d653509d2230e24.bin": [
    "garden-gb-69d4aeef7bf97dce.bin",
    "69d4aeef7bf97dce55efdac474ac62f03fa765b5855c6436b1c88a325cd9bf2b"
  ],
  "garden-gb-5acf269428212c08.bin": [
    "garden-gb-3b72e37d621bd072.bin",
    "3b72e37d621bd07274a7ec22661dbe294ee852ce96558ffc0f5268ea3cd98d8f"
  ],
  "garden-gb-5d556b7f60400851.bin": [
    "garden-gb-c6bdcd4037d0b110.bin",
    "c6bdcd4037d0b11003b91db0bebb2b3bc1c73f7294ba561848909754d3434758"
  ],
  "garden-gb-64204ced37e229a5.bin": [
    "garden-gb-8311bb7242e2e1c1.bin",
    "8311bb7242e2e1c1c71b8c75d2e35f03cb3f5e1d831cd940424abcd8b479f05f"
  ],
  "garden-gb-662e6a763712ddc0.bin": [
    "garden-gb-e46d18d40e7a9d37.bin",
    "e46d18d40e7a9d376202332d2787996a411829a52321ab0636e5efb806b78ccb"
  ],
  "garden-gb-6d29718c93e3cbd8.bin": [
    "garden-gb-5936f526c6acbc1d.bin",
    "5936f526c6acbc1d8db1f2a356b87eef66ac3e605ac8a0474ba7202eae679c9f"
  ],
  "garden-gb-701975a8d396a923.bin": [
    "garden-gb-90ef1b7e32398b3d.bin",
    "90ef1b7e32398b3d25d4292af419197cb348e8b2fadb2477c6f62f9b597bb7b9"
  ],
  "garden-gb-8e7d37e5d2f6f2c3.bin": [
    "garden-gb-df5db808e315914e.bin",
    "df5db808e315914e4d487b03061e71c1a0f1382507cc82e4dc7dc4726a897549"
  ],
  "garden-gb-ac6e0b70fc3aaa03.bin": [
    "garden-gb-eace52709d42e66e.bin",
    "eace52709d42e66ead8c9427fc2269af01e026662b8df5e56267106832afee09"
  ],
  "garden-gb-b1b0f86edd9220eb.bin": [
    "garden-gb-2a87a00968b59034.bin",
    "2a87a00968b59034efc21d9f940960b0c905e73bd13627ff2edeebcd505061dc"
  ],
  "garden-gb-b603fd5fe4776a73.bin": [
    "garden-gb-1c450a860c540ebf.bin",
    "1c450a860c540ebfc91d8bb115f8b9a075c12169dc2fd3483b7481a0d6c2ed27"
  ],
  "garden-gb-bf5591f2d8561f4e.bin": [
    "garden-gb-9e95c2728ac536f2.bin",
    "9e95c2728ac536f2e891a89e52e8168802dab7f10719eebcee90ec62fb5442ae"
  ],
  "garden-gb-c075f6942d82b759.bin": [
    "garden-gb-a68b70b1b786d4f8.bin",
    "a68b70b1b786d4f80a015e7c772795c91954c4cb435e6841a5111642a9fc7c93"
  ],
  "garden-gb-c5b62bbf5f3421c8.bin": [
    "garden-gb-5cda579e4e646bb6.bin",
    "5cda579e4e646bb6e1963e2e166874c221ce620e16d7259abc9694e288bccf1c"
  ],
  "garden-gb-ca8f95dd639dfeac.bin": [
    "garden-gb-59f1f6e9de5b00ca.bin",
    "59f1f6e9de5b00ca6d79567cf5a0663d576e9a422e2f683370b1399b1da5fb21"
  ],
  "garden-gb-d1a5056318ee19fd.bin": [
    "garden-gb-ab2c9332dc6ecd15.bin",
    "ab2c9332dc6ecd151182f50564e14dc3d2787d9384ec24ea55bd3be69f930159"
  ],
  "garden-gb-dc16cd1124c61df1.bin": [
    "garden-gb-94c9281ec33f9b37.bin",
    "94c9281ec33f9b372cad011275b6bb8fc51fc46840f2643b18c193e3986fb8cc"
  ],
  "garden-gb-de2166543e39baa2.bin": [
    "garden-gb-ea8b054d304308b8.bin",
    "ea8b054d304308b88fa96e528eede6aa13e930561cf72677f7d67fff948faca5"
  ],
  "garden-gb-e85e08d6331ec232.bin": [
    "garden-gb-067e6d45f17d8f53.bin",
    "067e6d45f17d8f536384a59bf625893dc7be2fbf3a9cd56f7e40f77ed36eaf96"
  ],
  "garden-gb-eaff382bfe0f1e9d.bin": [
    "garden-gb-be10f044e66e7c43.bin",
    "be10f044e66e7c433c3598e62b7deb5ddb1a5b72bf9faa47e52f5445450b5de2"
  ],
  "garden-gb-ee3194069f3c2f18.bin": [
    "garden-gb-037a8c055b2d2e2d.bin",
    "037a8c055b2d2e2d3d1e1ff14855c75be12e5c0c49cd65ee9612ee66b0e751f1"
  ],
  "garden-gb-f04a46916eff6b74.bin": [
    "garden-gb-cae2f3f837958d89.bin",
    "cae2f3f837958d894ea6e84082958fcb3e1bc4fcafb9c73bc549cbc6c8c7565a"
  ],
  "garden-gb-f6ea383cfa7928e3.bin": [
    "garden-gb-f7b74bb79b5ef90e.bin",
    "f7b74bb79b5ef90e0102cede39e0eef3b0daba297fe01b095964ff6cef165295"
  ],
  "garden-gb-f9659cfb9a8a7e93.bin": [
    "garden-gb-2a3a436b3b2c00bd.bin",
    "2a3a436b3b2c00bd65361789993dc8e77a032324a2693134593e5bc7c707a917"
  ],
  "garden-us-153c9aee8ba6a8f0.bin": [
    "garden-us-d8f0effee0dd0e8f.bin",
    "d8f0effee0dd0e8f84908a829ba8f06d2dc0f3fed3fd816cc218edf8a218c454"
  ],
  "garden-us-4487199765ca54fa.bin": [
    "garden-us-7f1e167636f6ce24.bin",
    "7f1e167636f6ce248de838816878328a240e44efe8de6d4a9b179140a2017f80"
  ],
  "garden-us-50af9eb8ffa0df8f.bin": [
    "garden-us-2a9a246d6dcbbec2.bin",
    "2a9a246d6dcbbec2ac5c6bf6e181d18e8f01d56bb18cddd72c4f1abcb95da51b"
  ],
  "garden-us-91d9acd40ddafe4c.bin": [
    "garden-us-6b24595d3fbab925.bin",
    "6b24595d3fbab925bc46c609d4cb87fef070a96983a02a573c7a691c1a136b14"
  ],
  "garden-gb-07972b8c649fdb1c.bin": [
    "garden-gb-d72e23214e806505.bin",
    "d72e23214e8065055001fbab9e458d9c88c4f2a21368e310f3a5c01fa6ea64ef"
  ]
}
async function prepareVoiceUpdates() {
  if (!(await caches.has(audioCache))) return
  const cache = await caches.open(audioCache)
  // A device may have both generations cached. Fetch the shared target once.
  const queue = Object.entries(voiceUpdates)
  const pending = new Set()
  let failure
  async function migrate() {
    try {
      while (!failure && queue.length) {
        const [old, [file, expected]] = queue.shift()
        if (!await cache.match('data/' + old, {ignoreSearch: true})) continue
        if (pending.has(file)) continue
        pending.add(file)
        const path = 'data/' + file
        const valid = async response => {
          if (response?.status !== 200) return false
          const bytes = await response.clone().arrayBuffer()
          const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))
          return Array.from(hash, x => x.toString(16).padStart(2, '0')).join('') === expected
        }
        if (await valid(await cache.match(path))) continue
        const response = await fetch(path, {cache: 'reload'})
        if (!await valid(response)) throw Error('Incomplete speech update')
        await cache.put(path, response)
      }
    } catch (error) {
      failure = error || Error('Voice migration stopped')
    }
  }
  await Promise.all([migrate(), migrate(), migrate()])
  if (failure) throw failure
}
self.addEventListener('install', (event) => {
  // A previous release may still be in the CDN while its replacement rolls out.
  const changed = new Set(['./', 'index.html', 'style.css', 'appearance.js', 'app.js', 'engine.js', 'sound.js', 'storage.js', 'data/voice-us.json', 'data/voice-gb.json', 'tide.js', 'buddy.js', 'cloud/panel.mjs', 'cloud/profile.mjs', 'cloud/access.mjs'])
  const requests = shell.map((path) =>
    new Request(changed.has(path) ? path + '?v=33yaji1' : path, { cache: 'reload' }),
  )
  // Only activate a complete bundle. Existing pages keep their in-memory state.
  event.waitUntil(caches.open(cacheName).then((cache) => cache.addAll(requests)).then(prepareVoiceUpdates).then(() => self.skipWaiting()))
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
      if (!speech || response.status !== 200) return response
      async function storeRecording() {
        // Do not poison the offline cache if a rollout returns a partial file
        // or a successful HTML response in place of a recording.
        const garden = /\/garden-(?:us|gb)-([a-f0-9]{16})\.bin$/.exec(new URL(request.url).pathname)
        if (garden) {
          const data = await response.clone().arrayBuffer()
          const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', data))
          const prefix = [...digest.slice(0,8)].map(x => x.toString(16).padStart(2,'0')).join('')
          if (prefix !== garden[1]) return false
        }
        try {
          await cache.put(request, response.clone())
        } catch {
          // A full device can still play the live response.
        }
        return true
      }
      // Let playback observe network progress. The player only decodes once
      // the stream closes, after the same integrity check used for downloads.
      if (request.headers.get('X-Yaji-Playback') && response.body && typeof TransformStream === 'function') {
        const stream = response.clone().body.pipeThrough(new TransformStream({
          async flush() {
            if (!await storeRecording()) throw Error('Invalid recording')
          },
        }))
        return new Response(stream)
      }
      return await storeRecording() ? response : Response.error()
    })(),
  )
})
