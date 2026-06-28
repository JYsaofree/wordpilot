import { createDefaultSettings } from '../storage/repository.js';
export class SettingsService {
  constructor(repository){ this.repository = repository; this.settings = createDefaultSettings(); }
  async load(){ this.settings = await this.repository.loadSettings(createDefaultSettings()); return this.settings; }
  async save(partial){ this.settings = { ...this.settings, ...partial }; await this.repository.saveSettings(this.settings); return this.settings; }
  get(key){ return this.settings[key]; }
  set(key, value){ this.settings[key] = value; return this.save({ [key]: value }); }
}
export function coerceSettingValue(name, value){
  if(['sessionSize','stageReviewSize','sprintGroupSize','batchEnrichLimit','enrichDelay','libraryPageSize'].includes(name)) return Number(value);
  if(['autoSpeak','autoSpeakNext','autoReadExample','remoteTTS','enrichOnImport'].includes(name)) return !!value;
  if(name === 'speechRate') return Number(value);
  return value;
}
