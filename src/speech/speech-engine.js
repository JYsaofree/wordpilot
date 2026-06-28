import { voiceService } from './voice-service.js';
const IS_EDGE = /Edg\//i.test(navigator.userAgent || '');
export class SpeechEngine {
  constructor({ rate = 0.92, remote = false } = {}){
    this.rate = rate;
    this.remote = remote;
    this.serial = 0;
    this.unlocked = false;
  }
  unlock(){
    this.unlocked = true;
    try{
      const u = new SpeechSynthesisUtterance(' ');
      u.volume = 0;
      speechSynthesis.speak(u);
    }catch{}
  }
  stop(){
    this.serial += 1;
    try{ speechSynthesis.cancel(); }catch{}
  }
  async speak(text, opts = {}){
    const serial = ++this.serial;
    if(document.visibilityState === 'hidden') return false;
    await voiceService.waitForVoices(IS_EDGE ? 2600 : 1200);
    for(let attempt=0; attempt<3; attempt++){
      if(serial !== this.serial) return false;
      const ok = await this.speakOnce(text, { ...opts, attempt });
      if(ok) return true;
      await sleep(IS_EDGE ? 420 + attempt*260 : 220 + attempt*180);
    }
    if(this.remote) return await this.remoteSpeak(text);
    return false;
  }
  async speakOnce(text, { attempt = 0, lang = 'en-US' } = {}){
    if(!('speechSynthesis' in globalThis)) return false;
    try{ speechSynthesis.cancel(); }catch{}
    await sleep(IS_EDGE ? 180 : 80);
    return await new Promise(resolve => {
      let settled = false;
      let started = false;
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang;
      utterance.rate = this.rate;
      utterance.voice = voiceService.choose(lang);
      utterance.onstart = () => { started = true; };
      utterance.onend = () => finish(true);
      utterance.onerror = () => finish(false);
      const finish = ok => {
        if(settled) return;
        settled = true;
        resolve(ok);
      };
      try{
        speechSynthesis.resume?.();
        speechSynthesis.speak(utterance);
      }catch(error){ finish(false); return; }
      setTimeout(() => { try{ speechSynthesis.resume?.(); }catch{} }, IS_EDGE ? 900 : 500);
      setTimeout(() => {
        if(settled) return;
        if(IS_EDGE && (started || speechSynthesis.speaking)) return;
        finish(false);
      }, IS_EDGE ? 3300 + attempt*600 : 1700 + attempt*400);
    });
  }
  async remoteSpeak(text){
    try{
      const url = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=en&q=${encodeURIComponent(text)}`;
      const audio = new Audio(url);
      await audio.play();
      return true;
    }catch{ return false; }
  }
}
function sleep(ms){ return new Promise(r => setTimeout(r, ms)); }
