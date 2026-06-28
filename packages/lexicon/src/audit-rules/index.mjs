import { auditWordRecord, auditLexicon } from '../index.mjs';

export const registry = [
  { id: 'word-record-audit', kind: 'audit-rule', run: auditWordRecord },
  { id: 'lexicon-audit', kind: 'audit-rule', run: auditLexicon }
];
export function listModuleIds(){ return registry.map(item => item.id); }
export function findModule(id){ return registry.find(item => item.id === id) || null; }
