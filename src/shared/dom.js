export const $ = (selector, root = document) => root.querySelector(selector);
export const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

export function on(target, eventName, handler, options) {
  target?.addEventListener?.(eventName, handler, options);
  return () => target?.removeEventListener?.(eventName, handler, options);
}

export function dispatchAppEvent(type, detail = {}) {
  window.dispatchEvent(new CustomEvent(`wordpilot:${type}`, { detail }));
}
