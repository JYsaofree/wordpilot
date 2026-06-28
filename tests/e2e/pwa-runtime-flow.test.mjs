import assert from 'node:assert/strict';
import fs from 'node:fs';
const runtime = fs.readFileSync('src/app/wordpilot-runtime.js','utf8');
for (const token of ['createAppState','GoldLexiconService','bindRuntimeEvents','renderAll','registerServiceWorker']) {
  assert.match(runtime, new RegExp(token), `runtime should include ${token}`);
}
const bindings = fs.readFileSync('src/ui/runtime-bindings.js','utf8');
for (const token of ['handleImport','gradeCurrent','restoreBackup','handleOCR','buildQueue']) {
  assert.match(bindings, new RegExp(token), `bindings should include ${token}`);
}
console.log('pwa runtime flow ok');
