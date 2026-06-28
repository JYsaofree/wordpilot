import { reportToMarkdown } from '../analytics/report-service.js';
import { downloadText } from '../export/csv-export.js';
export function exportReportMarkdown(report){ downloadText(`wordpilot-report-${Date.now()}.md`, reportToMarkdown(report), 'text/markdown'); }
export function exportReportJSON(report){ downloadText(`wordpilot-report-${Date.now()}.json`, JSON.stringify(report, null, 2), 'application/json'); }
