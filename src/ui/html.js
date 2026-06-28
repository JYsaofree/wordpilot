export function h(tag, attrs = {}, children = []){
  const el = document.createElement(tag);
  for(const [key,value] of Object.entries(attrs || {})){
    if(key === 'class') el.className = value;
    else if(key.startsWith('on') && typeof value === 'function') el.addEventListener(key.slice(2).toLowerCase(), value);
    else if(value !== false && value != null) el.setAttribute(key, value === true ? '' : String(value));
  }
  for(const child of Array.isArray(children) ? children : [children]){
    if(child == null) continue;
    el.append(child.nodeType ? child : document.createTextNode(String(child)));
  }
  return el;
}
export function mount(target, child){
  const el = typeof target === 'string' ? document.querySelector(target) : target;
  if(el) el.replaceChildren(child);
  return child;
}
export function fragment(children = []){
  const f = document.createDocumentFragment();
  for(const child of children) if(child != null) f.append(child.nodeType ? child : document.createTextNode(String(child)));
  return f;
}
