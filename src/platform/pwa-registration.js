export function setupPWAInstall({ button, onPrompt } = {}){
  let deferredPrompt = null;
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    deferredPrompt = event;
    button?.classList.remove('hidden');
    onPrompt?.(event);
  });
  button?.addEventListener('click', async () => {
    if(!deferredPrompt) return;
    await deferredPrompt.prompt();
    deferredPrompt = null;
    button.classList.add('hidden');
  });
}

export function registerServiceWorker({ onUpdate } = {}){
  if(!('serviceWorker' in navigator)) return Promise.resolve(null);
  return navigator.serviceWorker.register('./sw.js').then(reg => {
    reg.addEventListener('updatefound', () => {
      const worker = reg.installing;
      worker?.addEventListener('statechange', () => {
        if(worker.state === 'installed' && navigator.serviceWorker.controller) onUpdate?.(worker);
      });
    });
    navigator.serviceWorker.addEventListener('controllerchange', () => window.location.reload());
    return reg;
  }).catch(error => { console.warn('PWA registration failed', error); return null; });
}

export function showUpdateToast(worker){
  const bar = document.createElement('div');
  bar.className = 'update-toast';
  bar.innerHTML = '<span>新版本已准备好</span><button>立即刷新</button>';
  document.body.appendChild(bar);
  bar.querySelector('button').onclick = () => worker.postMessage({ type:'SKIP_WAITING' });
}
