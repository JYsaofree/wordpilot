import { computeOverview, masteryDistribution, posDistribution, weakWordReport, trainingAccuracy } from './stats-engine.js';
export function buildLearningReport({ words = [], trainingHistory = [], date = new Date() } = {}){
  const overview = computeOverview(words);
  const mastery = masteryDistribution(words);
  const pos = posDistribution(words);
  const weak = weakWordReport(words);
  const training = trainingAccuracy(trainingHistory);
  return {
    generatedAt: date.toISOString(),
    overview,
    mastery,
    pos,
    weak,
    training,
    suggestions: buildSuggestions({ overview, weak, training })
  };
}
export function buildSuggestions({ overview, weak, training }){
  const items = [];
  if(overview.due > 40) items.push('待复习词较多，建议先完成普通 SRS，再进入专项训练。');
  if(overview.fresh > 0) items.push('新词建议先用认词模式，再用拼写模式巩固。');
  if(weak.length > 10) items.push('薄弱词较集中，建议使用完形填空和听写修复语境记忆。');
  if(training.total && training.accuracy < 75) items.push('专项训练正确率偏低，建议降低每组数量并开启例句朗读。');
  if(!items.length) items.push('学习状态稳定，可以增加一日速背或听写训练。');
  return items;
}
export function reportToMarkdown(report){
  return [
    `# WordPilot 学习报告`,
    `生成时间：${report.generatedAt}`,
    ``,
    `## 总览`,
    `- 总词数：${report.overview.total}`,
    `- 待复习：${report.overview.due}`,
    `- 新词：${report.overview.fresh}`,
    `- 熟词：${report.overview.mastered}`,
    `- 薄弱词：${report.overview.weak}`,
    ``,
    `## 专项训练`,
    `- 题数：${report.training.total}`,
    `- 正确率：${report.training.accuracy}%`,
    ``,
    `## 建议`,
    ...report.suggestions.map(x => `- ${x}`)
  ].join('\n');
}
