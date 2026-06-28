import assert from 'node:assert/strict';
import { buildLearningReport } from '../src/analytics/report-service.js';
const report = buildLearningReport({ words:[{word:'a',box:0,repetitions:0,due:'2000-01-01',meanings:[{partOfSpeech:'noun'}]}], trainingHistory:[{correct:true}] });
assert.equal(report.overview.total, 1);
assert.ok(report.suggestions.length);
console.log('analytics-report.test ok');
