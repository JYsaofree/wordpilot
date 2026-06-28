import { createProgress } from '../domain/session-model.js';
import { createDefaultSettings } from '../storage/repository.js';

export function createAppState(){
  return {
    words: [],
    settings: createDefaultSettings(),
    progress: createProgress(),
    currentId: null,
    revealed: false,
    undoStack: [],
    gold: null,
    speech: null,
    ocrWords: [],
    deferredPrompt: null,
    libraryVisible: 80,
    lastImportMessage: '',
    trainingHistory: []
  };
}

export function getCurrentWord(state){ return state.words.find(w => w.id === state.currentId) || null; }
export function replaceWord(state, word){ state.words = state.words.map(w => w.id === word.id ? word : w); return word; }
export function findWordById(state, id){ return state.words.find(w => w.id === id) || null; }
export function findWordByText(state, word){ const key = String(word || '').toLowerCase(); return state.words.find(w => String(w.word || '').toLowerCase() === key) || null; }
export function setCurrentFromQueue(state){ state.currentId = state.progress.queueIds?.[0] || null; state.revealed = false; return getCurrentWord(state); }
export function pushUndo(state){
  const word = getCurrentWord(state);
  if(!word) return;
  state.undoStack.push({ word: JSON.parse(JSON.stringify(word)), queueIds:[...(state.progress.queueIds || [])], currentId:state.currentId, revealed:state.revealed });
  state.undoStack = state.undoStack.slice(-12);
}
export function restoreUndo(state){
  const snapshot = state.undoStack.pop();
  if(!snapshot) return false;
  state.words = state.words.map(w => w.id === snapshot.word.id ? snapshot.word : w);
  state.progress.queueIds = snapshot.queueIds;
  state.currentId = snapshot.currentId;
  state.revealed = snapshot.revealed;
  return true;
}
