import { createJsonCollection } from '../../../packages/storage/src/index.mjs';
import { createServer, createSyncService, createPersistentDeviceRegistry, createPersistentConflictStore } from './index.mjs';

const port = Number(process.env.PORT || process.env.SYNC_PORT || 4174);
const dataFile = process.env.WORDPILOT_SYNC_FILE || 'data/sync/records.json';
const devicesFile = process.env.WORDPILOT_SYNC_DEVICES_FILE || 'data/sync/devices.json';
const conflictsFile = process.env.WORDPILOT_SYNC_CONFLICTS_FILE || 'data/sync/conflicts.json';
const repository = createJsonCollection(dataFile);
const service = createSyncService({
  repository,
  devices: createPersistentDeviceRegistry(devicesFile),
  conflicts: createPersistentConflictStore(conflictsFile)
});
createServer(service).listen(port, () => {
  console.log(`WordPilot sync-api listening on http://localhost:${port}`);
});
