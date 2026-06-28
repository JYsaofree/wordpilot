export function readSettingsFromForm(){
  const get = id => document.getElementById(id);
  return {
    sessionSize: Number(get('sessionSize')?.value) || 40,
    stageReviewSize: Number(get('stageReviewSize')?.value) || 40,
    sprintGroupSize: Number(get('sprintGroupSize')?.value) || 20,
    sprintTarget: get('sprintTarget')?.value || 'unmastered',
    speechRate: Number(get('speechRate')?.value) || 0.92,
    autoSpeak: !!get('autoSpeak')?.checked,
    autoSpeakNext: !!get('autoSpeakNext')?.checked,
    autoReadExample: !!get('autoReadExample')?.checked,
    remoteTTS: !!get('remoteTTS')?.checked,
    enrichOnImport: !!get('enrichOnImport')?.checked,
    batchEnrichLimit: Number(get('batchEnrichLimit')?.value) || 80,
    enrichDelay: Number(get('enrichDelay')?.value) || 260,
    dailyReviewTarget: Number(get('dailyReviewTarget')?.value) || 40,
    backupReminderDays: Number(get('backupReminderDays')?.value) || 7
  };
}

export function writeSettingsToForm(settings = {}){
  const set = (id, value) => { const el = document.getElementById(id); if(el) el.value = value ?? ''; };
  const check = (id, value) => { const el = document.getElementById(id); if(el) el.checked = !!value; };
  set('sessionSize', settings.sessionSize || 40);
  set('stageReviewSize', settings.stageReviewSize || 40);
  set('sprintGroupSize', settings.sprintGroupSize || 20);
  set('sprintTarget', settings.sprintTarget || 'unmastered');
  set('speechRate', settings.speechRate || 0.92);
  const rateText = document.getElementById('speechRateText');
  if(rateText) rateText.textContent = `${settings.speechRate || 0.92}x`;
  check('autoSpeak', settings.autoSpeak);
  check('autoSpeakNext', settings.autoSpeakNext);
  check('autoReadExample', settings.autoReadExample);
  check('remoteTTS', settings.remoteTTS);
  check('enrichOnImport', settings.enrichOnImport);
  set('batchEnrichLimit', settings.batchEnrichLimit || 80);
  set('enrichDelay', settings.enrichDelay || 260);
  set('dailyReviewTarget', settings.dailyReviewTarget || 40);
  set('backupReminderDays', settings.backupReminderDays || 7);
}
