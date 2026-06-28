export const ok = value => ({ ok:true, value });
export const err = error => ({ ok:false, error });
export function unwrap(result, fallback = null){ return result?.ok ? result.value : fallback; }
export async function attempt(fn){
  try{ return ok(await fn()); }
  catch(error){ return err(error); }
}
export function invariant(condition, message = 'Invariant failed'){
  if(!condition) throw new Error(message);
}
