import assert from 'node:assert/strict';
import { analyzePersonalHealth, repairPersonalState, createEmergencyBackupPayload } from '../../src/personal/personal-doctor.js';

const state = {
  words: [
    { id:'1', word:'alpha', phonetic:'/a/', meanings:[{ zh:'阿尔法', partOfSpeech:'noun', example:{ en:'Alpha matters.', zh:'阿尔法很重要。' } }], usageExamples:[{ en:'Alpha matters.', zh:'阿尔法很重要。' }], repetitions:2, box:2, lapses:0, due:'2099-01-01' },
    { id:'2', word:'alpha', meanings:[], repetitions:0, box:0, lapses:1, due:'2000-01-01' },
    { id:'3', word:'beta', meanings:[], repetitions:0, box:0, lapses:0, due:'2000-01-01' }
  ],
  progress:{ queueIds:['1','missing-id','3'] },
  currentId:'missing-id',
  settings:{ dailyReviewTarget:20, backupReminderDays:7 }
};

const report = analyzePersonalHealth(state);
assert.equal(report.metrics.words, 3);
assert.equal(report.metrics.duplicates, 1);
assert.equal(report.metrics.orphanQueueIds, 1);
assert.ok(report.issues.some(i => i.code === 'no-backup'));

const repair = repairPersonalState(state);
assert.equal(repair.removedDuplicates, 1);
assert.equal(repair.removedOrphans, 1);
assert.equal(state.words.length, 2);
assert.deepEqual(state.progress.queueIds, ['1','3']);
assert.equal(state.currentId, '1');

const backup = createEmergencyBackupPayload(state);
assert.equal(backup.kind, 'personal-emergency-backup');
assert.ok(backup.health.metrics.words >= 2);
assert.ok(Array.isArray(backup.notes));
console.log('personal doctor ok');
