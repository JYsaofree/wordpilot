// Resolve before first paint. System mode only affects this device.
;(() => {
  const root = document.documentElement
  const system = matchMedia('(prefers-color-scheme: dark)')
  let mode
  try { mode = localStorage.getItem('yaji:appearance') } catch {}
  const manual = mode === 'light' || mode === 'dark'
  if (manual || mode === 'system') root.dataset.appearance = mode
  root.dataset.theme = manual ? mode : system.matches ? 'dark' : 'light'
  document.querySelector('meta[name="theme-color"]').content =
    root.dataset.theme === 'dark' ? '#181e1a' : '#f6f7f3'
})()
