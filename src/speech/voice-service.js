export class VoiceService {
  constructor(){
    this.voices = [];
    this.readyPromise = null;
    if('speechSynthesis' in globalThis){
      speechSynthesis.onvoiceschanged = () => { this.voices = speechSynthesis.getVoices?.() || []; };
    }
  }
  async waitForVoices(timeout = 1600){
    if(!('speechSynthesis' in globalThis)) return [];
    this.voices = speechSynthesis.getVoices?.() || [];
    if(this.voices.length) return this.voices;
    if(this.readyPromise) return this.readyPromise;
    this.readyPromise = new Promise(resolve => {
      const started = Date.now();
      const tick = () => {
        this.voices = speechSynthesis.getVoices?.() || [];
        if(this.voices.length || Date.now() - started > timeout) resolve(this.voices);
        else setTimeout(tick, 120);
      };
      tick();
    });
    return this.readyPromise;
  }
  choose(lang = 'en-US'){
    const voices = this.voices.length ? this.voices : (speechSynthesis.getVoices?.() || []);
    return voices.find(v => v.lang === lang && /Natural|Microsoft|Google|Samantha|Premium/i.test(v.name))
      || voices.find(v => /^en/i.test(v.lang))
      || voices[0]
      || null;
  }
}
export const voiceService = new VoiceService();
