import { SpeechEngine } from './speech-engine.js';
export function createRuntimeSpeech(settings){ return new SpeechEngine({ rate:settings.speechRate || 0.92, remote:!!settings.remoteTTS }); }
export function speakWord(engine, word){ if(word?.audio){ const audio = new Audio(word.audio); audio.play().catch(() => engine?.speak(word.word)); return; } return engine?.speak(word?.word || ''); }
export function speakText(engine, text){ return engine?.speak(text || ''); }
