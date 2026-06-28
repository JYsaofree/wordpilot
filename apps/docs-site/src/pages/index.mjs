export const registry = [
  { id: 'overview', kind: 'doc-page', title: '项目概览', docPath: 'docs/ARCHITECTURE.md' },
  { id: 'deployment', kind: 'doc-page', title: '部署说明', docPath: 'docs/GITHUB_PAGES.md' },
  { id: 'pwa-release', kind: 'doc-page', title: 'PWA 发布清单', docPath: 'docs/PWA_RELEASE_CHECKLIST.md' }
];
export function listModuleIds(){ return registry.map(item => item.id); }
export function findModule(id){ return registry.find(item => item.id === id) || null; }
