import { isDue, isNew, isMastered, todayISO, wordQualityScore } from '../domain/word-model.js';
import { createBackupPayload } from '../backup/backup-service.js';

function daysBetween(dateISO, now = new Date()){
  if(!dateISO) return null;
  const t = new Date(dateISO).getTime();
  if(Number.isNaN(t)) return null;
  return Math.max(0, Math.floor((now.getTime() - t) / 86400000));
}

function qualityRank(word){
  return wordQualityScore(word) + Number(word?.repetitions || 0) * 3 - Number(word?.lapses || 0) * 2;
}

export function analyzePersonalHealth(state = {}){
  const words = Array.isArray(state.words) ? state.words : [];
  const queueIds = Array.isArray(state.progress?.queueIds) ? state.progress.queueIds : [];
  const ids = new Set(words.map(w => w.id));
  const seenWords = new Set();
  const duplicates = [];
  for(const word of words){
    const key = String(word?.word || '').toLowerCase();
    if(!key) continue;
    if(seenWords.has(key)) duplicates.push(key);
    seenWords.add(key);
  }
  const metrics = {
    date: todayISO(),
    words: words.length,
    due: words.filter(isDue).length,
    newWords: words.filter(isNew).length,
    mastered: words.filter(isMastered).length,
    weak: words.filter(w => Number(w?.lapses || 0) > 0).length,
    noPhonetic: words.filter(w => !w?.phonetic).length,
    noMeaning: words.filter(w => !(w?.meanings || []).length).length,
    noExample: words.filter(w => !(w?.usageExamples || []).length && !(w?.meanings || []).some(m => m?.example?.en)).length,
    duplicates: [...new Set(duplicates)].length,
    orphanQueueIds: queueIds.filter(id => !ids.has(id)).length,
    queueSize: queueIds.length,
    lastBackupDays: daysBetween(state.settings?.lastBackupAt),
    backupReminderDays: Number(state.settings?.backupReminderDays || 7),
    dailyReviewTarget: Number(state.settings?.dailyReviewTarget || 40)
  };

  const issues = [];
  const add = (severity, code, message, fixable = false) => issues.push({ severity, code, message, fixable });
  if(metrics.words === 0) add('warning','empty-library','当前还没有个人词库，建议先导入一批要背的词。');
  if(metrics.orphanQueueIds) add('warning','orphan-queue',`复习队列中有 ${metrics.orphanQueueIds} 个失效 ID，可安全清理。`, true);
  if(metrics.duplicates) add('warning','duplicate-words',`检测到 ${metrics.duplicates} 个重复词，可保留质量更高的记录。`, true);
  if(metrics.noMeaning) add('warning','missing-meaning',`${metrics.noMeaning} 个词缺少释义，建议用金标修复或手动补齐。`);
  if(metrics.noExample) add('info','missing-example',`${metrics.noExample} 个词缺少例句，不影响复习，但会影响用法训练。`);
  if(metrics.lastBackupDays == null) add('warning','no-backup','尚未记录最近备份时间，建议导出一次备份。');
  else if(metrics.lastBackupDays >= metrics.backupReminderDays) add('warning','backup-due',`距离上次备份已 ${metrics.lastBackupDays} 天，建议导出备份。`);
  if(metrics.due > Math.max(80, metrics.dailyReviewTarget * 3)) add('info','too-many-due',`待复习词较多：${metrics.due} 个。建议先用每日目标分批处理。`);

  let score = 100;
  score -= Math.min(25, metrics.noMeaning * 2);
  score -= Math.min(20, metrics.orphanQueueIds * 5);
  score -= Math.min(15, metrics.duplicates * 3);
  if(metrics.lastBackupDays == null) score -= 12;
  else if(metrics.lastBackupDays >= metrics.backupReminderDays) score -= 8;
  score = Math.max(0, Math.round(score));

  return {
    ok: issues.filter(i => i.severity === 'warning').length === 0,
    score,
    metrics,
    issues,
    summary: issues.length ? `体检分 ${score}，发现 ${issues.length} 项需要关注。` : `体检分 ${score}，个人数据状态良好。`
  };
}

export function repairPersonalState(state = {}){
  const report = analyzePersonalHealth(state);
  const original = Array.isArray(state.words) ? state.words : [];
  const byWord = new Map();
  let removedDuplicates = 0;
  for(const word of original){
    const key = String(word?.word || '').toLowerCase();
    if(!key) continue;
    const existing = byWord.get(key);
    if(!existing || qualityRank(word) > qualityRank(existing)) byWord.set(key, word);
    if(existing) removedDuplicates += 1;
  }
  state.words = [...byWord.values()];
  const ids = new Set(state.words.map(w => w.id));
  const beforeQueue = Array.isArray(state.progress?.queueIds) ? state.progress.queueIds.length : 0;
  state.progress.queueIds = (state.progress?.queueIds || []).filter(id => ids.has(id));
  if(state.currentId && !ids.has(state.currentId)) state.currentId = state.progress.queueIds[0] || null;
  const removedOrphans = beforeQueue - state.progress.queueIds.length;
  return {
    before: report.metrics,
    removedDuplicates,
    removedOrphans,
    after: analyzePersonalHealth(state).metrics
  };
}

export function createEmergencyBackupPayload(state = {}){
  return {
    ...createBackupPayload(state),
    kind: 'personal-emergency-backup',
    health: analyzePersonalHealth(state),
    notes: [
      'This file contains WordPilot personal data, settings, progress, and a health report.',
      'Keep it private. Use Settings / Backup to restore words and progress.'
    ]
  };
}
