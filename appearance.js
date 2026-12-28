// Resolve before first paint. System mode only affects this device.
;(() => {
  if (location.protocol !== 'file:' && navigator.serviceWorker?.controller) {
    // Begin reading the verified offline bundle while the modules load.
    for (const path of ['words.json', 'uk.tsv']) {
      const link = document.createElement('link')
      link.rel = 'preload'
      link.as = 'fetch'
      link.crossOrigin = 'anonymous'
      link.href = './data/' + path + '?v=34yaji1'
      document.head.append(link)
    }
  }
  const root = document.documentElement
  const system = matchMedia('(prefers-color-scheme: dark)')
  let mode
  try { mode = localStorage.getItem('yaji:appearance') } catch {}
  const manual = mode === 'light' || mode === 'dark'
  if (manual || mode === 'system') root.dataset.appearance = mode
  root.dataset.theme = manual ? mode : system.matches ? 'dark' : 'light'
  document.querySelector('meta[name="theme-color"]').content =
    root.dataset.theme === 'dark' ? '#0c1c22' : '#f7f7ef'
})()
