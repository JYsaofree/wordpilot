export function setupGlobalErrorGuards() {
  window.addEventListener('unhandledrejection', event => {
    console.warn('[WordPilot] unhandled promise rejection:', event.reason);
  });
  window.addEventListener('error', event => {
    console.warn('[WordPilot] runtime error:', event.error || event.message);
  });
}
