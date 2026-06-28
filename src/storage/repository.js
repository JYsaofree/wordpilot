import { APP_VERSION, SCHEMA_VERSION } from '../app/version.js';
import { createProgress, progressForStorage } from '../domain/session-model.js';
export class WordPilotRepository {
  constructor(adapter){
    this.adapter = adapter;
    this.keys = {
      words:'wordpilot.words',
      progress:'wordpilot.progress',
      settings:'wordpilot.settings',
      cache:'wordpilot.translationCache'
    };
  }
  async loadWords(){ return await this.adapter.get(this.keys.words) || []; }
  async saveWords(words){ return await this.adapter.set(this.keys.words, words); }
  async loadProgress(){ return createProgress(await this.adapter.get(this.keys.progress) || {}); }
  async saveProgress(progress){ return await this.adapter.set(this.keys.progress, progressForStorage(progress)); }
  async loadSettings(defaults = {}){ return { ...defaults, ...(await this.adapter.get(this.keys.settings) || {}) }; }
  async saveSettings(settings){ return await this.adapter.set(this.keys.settings, settings); }
  async loadCache(){ return await this.adapter.get(this.keys.cache) || {}; }
  async saveCache(cache){ return await this.adapter.set(this.keys.cache, cache); }
  async exportBackup(){
    return {
      app:'WordPilot',
      version:APP_VERSION,
      schemaVersion:SCHEMA_VERSION,
      exportedAt:new Date().toISOString(),
      words: await this.loadWords(),
      progress: await this.loadProgress(),
      settings: await this.loadSettings(),
      translationCache: await this.loadCache()
    };
  }
  async importBackup(data){
    if(data.words) await this.saveWords(data.words);
    if(data.progress) await this.saveProgress(data.progress);
    if(data.settings) await this.saveSettings(data.settings);
    if(data.translationCache) await this.saveCache(data.translationCache);
  }
}
export function createDefaultSettings(){
  return {
    sessionSize:40,
    stageReviewSize:40,
    sprintGroupSize:20,
    sprintTarget:'unmastered',
    speechRate:0.92,
    autoSpeak:false,
    autoSpeakNext:false,
    autoReadExample:false,
    remoteTTS:false,
    enrichOnImport:false,
    batchEnrichLimit:80,
    enrichDelay:260,
    libraryPageSize:40,
    dailyReviewTarget:40,
    backupReminderDays:7,
    lastBackupAt:null
  };
}
