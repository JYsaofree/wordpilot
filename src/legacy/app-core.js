// WordPilot v37 keeps this file only as a migration guard.
// The browser entrypoint no longer imports legacy/app-core.js directly.
export async function bootLegacyRuntime(){
  return import('../app/wordpilot-runtime.js');
}
