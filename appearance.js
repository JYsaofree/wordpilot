// Resolve before first paint. System mode only affects this device.
;(() => {
  if (location.protocol !== 'file:') {
    // Match hasLogin() in cloud/auth.mjs without waiting for a module.
    let account = false
    try { account = !!localStorage.getItem('yaji-bgnltihr-auth-v1') } catch {}
    const paths = navigator.serviceWorker?.controller
      ? ['words.json?v=37tide24pages1', 'uk.tsv?v=34yaji1']
      : ['starter.json?v=37tide24pages1']
    if (account && !navigator.serviceWorker?.controller) paths.push('glosses.json?v=37tide24pages1')
    for (const path of paths) {
      const link = document.createElement('link')
      link.rel = 'preload'
      link.as = 'fetch'
      link.crossOrigin = 'anonymous'
      link.href = './data/' + path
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
    root.dataset.theme === 'dark' ? '#000000' : '#f7f7ef'
})()
