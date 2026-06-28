export class ToastCenter {
  constructor(root = document.body){ this.root = root; this.current = null; }
  show(message, { duration = 2600, type = 'normal' } = {}){
    this.current?.remove();
    const el = document.createElement('div');
    el.className = `toast toast-${type}`;
    el.textContent = message;
    this.root.appendChild(el);
    this.current = el;
    setTimeout(() => { if(this.current === el){ el.remove(); this.current = null; } }, duration);
  }
}
export const toastCenter = new ToastCenter();
