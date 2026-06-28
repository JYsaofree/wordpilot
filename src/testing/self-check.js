export function assert(condition, message){ if(!condition) throw new Error(message || 'assertion failed'); }
export function runBrowserSelfCheck(){
  assert(document.querySelector('#review'), 'review view missing');
  assert(document.querySelector('#training'), 'training view missing');
  assert(document.querySelector('#analytics'), 'analytics view missing');
  return true;
}
