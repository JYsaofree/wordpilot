import { runPreflight } from './app/preflight.js';
import { APP_NAME, APP_VERSION, APP_CODENAME } from './app/version.js';
import { bootTrainingView } from './training/training-view.js';
import { bootAnalyticsView } from './analytics/analytics-view.js';
import { runBrowserSelfCheck } from './testing/self-check.js';
import { GoldLexiconService } from './lexicon/gold-service.js';
import { TrainingSession } from './training/session-engine.js';
import { buildLearningReport } from './analytics/report-service.js';
import { SpeechEngine } from './speech/speech-engine.js';
import { auditLexicon } from './lexicon/quality-auditor.js';
import { bootWordPilotRuntime } from './app/wordpilot-runtime.js';

async function bootWordPilot() {
  runPreflight();
  console.info(`${APP_NAME} ${APP_VERSION} · ${APP_CODENAME}`);

  // v37 boots through the modular app runtime layer.
  await bootWordPilotRuntime();

  queueMicrotask(async () => {
    try {
      runBrowserSelfCheck();
      await bootTrainingView();
      bootAnalyticsView();
      console.info('WordPilot v37 modules ready: training, analytics, self-check.');
    } catch (err) {
      console.error('WordPilot v37 module boot failed:', err);
    }
  });

  window.WordPilotModules = {
    GoldLexiconService,
    TrainingSession,
    buildLearningReport,
    SpeechEngine,
    auditLexicon,
  };
}

bootWordPilot().catch((err) => {
  console.error('WordPilot boot failed:', err);
});
