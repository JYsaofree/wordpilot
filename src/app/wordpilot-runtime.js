import { APP_VERSION } from './version.js';
import { createAppState, setCurrentFromQueue } from './app-state.js';
import { readWords, readProgress, readSettings } from '../storage/word-store.js';
import { createDefaultSettings } from '../storage/repository.js';
import { createProgress } from '../domain/session-model.js';
import { GoldLexiconService } from '../lexicon/gold-service.js';
import { createRuntimeSpeech } from '../speech/runtime-speech.js';
import { buildQueue, bindRuntimeEvents, persistState } from '../ui/runtime-bindings.js';
import { renderAll, toast } from '../ui/runtime-renderers.js';
import { writeSettingsToForm } from '../settings/runtime-settings.js';
import { registerServiceWorker, setupPWAInstall, showUpdateToast } from '../platform/pwa-registration.js';
import { normalizeLexiconRecord } from '../lexicon/normalizer.js';

function normalizeProgress(raw = {}){
  return { ...createProgress(raw), queueIds:Array.isArray(raw.queueIds) ? raw.queueIds : [], currentId:raw.currentId || null };
}

function normalizeWords(words = [], gold){
  const seen = new Set();
  return words.map(word => {
    const record = gold?.get(word.word) ? gold.normalize(word.word, word) : normalizeLexiconRecord(word);
    return record;
  }).filter(word => {
    if(!word.word || seen.has(word.word)) return false;
    seen.add(word.word);
    return true;
  });
}

async function loadState(){
  const state = createAppState();
  state.gold = await new GoldLexiconService({ url:'./gold-lexicon.json' }).load();
  state.settings = { ...createDefaultSettings(), ...(await readSettings()) };
  state.words = normalizeWords(await readWords(), state.gold);
  state.progress = normalizeProgress(await readProgress());
  state.currentId = state.progress.currentId || state.progress.queueIds?.[0] || null;
  state.speech = createRuntimeSpeech(state.settings);
  if(!state.currentId || !state.words.some(w => w.id === state.currentId)) buildQueue(state, false);
  else setCurrentFromQueue(state);
  return state;
}

function exposeDiagnostics(state){
  window.WordPilotRuntime = {
    version: APP_VERSION,
    getState: () => state,
    rebuildQueue: () => { buildQueue(state, true); renderAll(state); },
    exportState: () => JSON.parse(JSON.stringify({ words:state.words, progress:state.progress, settings:state.settings }))
  };
}

export async function bootWordPilotRuntime(){
  const state = await loadState();
  writeSettingsToForm(state.settings);
  bindRuntimeEvents(state);
  renderAll(state);
  await persistState(state);
  setupPWAInstall({ button:document.getElementById('installBtn') });
  await registerServiceWorker({ onUpdate:showUpdateToast });
  exposeDiagnostics(state);
  if(!state.gold?.status?.().ready) toast('金标词库未加载，仍可使用离线兜底词条');
  console.info(`WordPilot runtime ${APP_VERSION} booted with ${state.words.length} words.`);
  return state;
}

