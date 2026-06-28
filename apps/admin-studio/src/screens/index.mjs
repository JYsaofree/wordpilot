export const registry = [
  { id: 'dashboard', kind: 'screen', title: '质量看板' },
  { id: 'entry-list', kind: 'screen', title: '词条列表' },
  { id: 'entry-detail', kind: 'screen', title: '词条详情' },
  { id: 'audit-issues', kind: 'screen', title: '审计问题' },
  { id: 'release-diff', kind: 'screen', title: '发布差异' },
  { id: 'export', kind: 'screen', title: '导出' }
];
export function listModuleIds(){ return registry.map(item => item.id); }
export function findModule(id){ return registry.find(item => item.id === id) || null; }
