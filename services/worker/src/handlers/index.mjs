import { auditLexicon } from '../../../../packages/lexicon/src/index.mjs';
import { createRelease } from '../../../../services/content-api/src/index.mjs';

export const DEFAULT_HANDLERS = {
  async 'lexicon.audit'(payload = {}) {
    return auditLexicon(payload.words || []);
  },
  async 'release.prepare'(payload = {}) {
    return createRelease({ id: payload.id || `release_${Date.now()}`, words: payload.words || [], previous: payload.previous || [], notes: payload.notes || 'worker prepared release' });
  },
  async 'sync.compact'(payload = {}) {
    const records = payload.records || [];
    const latest = new Map();
    for (const record of records) {
      const old = latest.get(record.id);
      if (!old || Date.parse(record.updatedAt || 0) >= Date.parse(old.updatedAt || 0)) latest.set(record.id, record);
    }
    return { before: records.length, after: latest.size, records: [...latest.values()] };
  }
};
