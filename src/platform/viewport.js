export function setupDynamicViewportUnit() {
  const apply = () => {
    document.documentElement.style.setProperty('--app-height', `${window.innerHeight}px`);
  };
  apply();
  window.addEventListener('resize', apply, { passive: true });
  window.addEventListener('orientationchange', apply, { passive: true });
  return apply;
}
