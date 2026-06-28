export function summarizeLearningReport(stats = {}){
  return {
    total: Number(stats.total || 0),
    due: Number(stats.due || 0),
    mastered: Number(stats.mastered || 0),
    recommendation: Number(stats.due || 0) > 30 ? '先清理到期复习' : '保持每日节奏'
  };
}
export const registry = [{ id: 'learning-summary-report', kind: 'report', render: summarizeLearningReport }];
export function listModuleIds(){ return registry.map(item => item.id); }
export function findModule(id){ return registry.find(item => item.id === id) || null; }
