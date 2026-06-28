import { auditLexicon } from '../index.mjs';

export function buildAuditedLexicon(words = []){
  const audit = auditLexicon(words);
  return { words, audit, blocked: audit.blocked, ready: !audit.blocked };
}
export const registry = [{ id: 'audited-lexicon-builder', kind: 'builder', build: buildAuditedLexicon }];
export function listModuleIds(){ return registry.map(item => item.id); }
export function findModule(id){ return registry.find(item => item.id === id) || null; }
