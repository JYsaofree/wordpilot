import { todayISO } from '../domain/word-model.js';
import { APP_VERSION, SCHEMA_VERSION } from '../app/version.js';

export function createBackupPayload({ words, settings, progress, trainingHistory = [] }){
  return { app:'WordPilot', version:APP_VERSION, schemaVersion:SCHEMA_VERSION, exportedAt:new Date().toISOString(), words, settings, progress, trainingHistory };
}

export function downloadJSON(data, filename){
  const blob = new Blob([JSON.stringify(data, null, 2)], { type:'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function exportBackup(state){
  downloadJSON(createBackupPayload(state), `wordpilot-v37-backup-${todayISO()}.json`);
}

export async function readBackupFile(file){
  if(!file) throw new Error('请选择 JSON 备份文件');
  const data = JSON.parse(await file.text());
  if(!Array.isArray(data.words)) throw new Error('备份文件缺少 words 数组');
  return data;
}
