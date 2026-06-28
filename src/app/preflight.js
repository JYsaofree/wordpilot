import { setupGlobalErrorGuards } from '../platform/error-guard.js';
import { setupDynamicViewportUnit } from '../platform/viewport.js';
import { reportRuntimeVersion } from '../platform/pwa-update.js';
import { APP_VERSION } from './version.js';

export function runPreflight() {
  setupGlobalErrorGuards();
  setupDynamicViewportUnit();
  reportRuntimeVersion(APP_VERSION);
}
