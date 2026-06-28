import { spawnSync } from 'node:child_process';
const commands = [
  ['node', ['scripts/verify-release.mjs']],
  ['node', ['apps/admin-studio/src/build-static.mjs']],
  ['node', ['tools/content-auditor/src/cli.mjs', 'gold-lexicon.json']],
  ['node', ['tools/lexicon-builder/src/cli.mjs', 'gold-lexicon.json', 'content/releases/seed-v37.json']],
  ...[
    'tests/platform-services.test.mjs',
    'tests/admin-workflow.test.mjs',
    'tests/pwa-build.test.mjs',
    'tests/complete-platform.test.mjs',
    'tests/admin/admin-studio.test.mjs',
    'tests/api/sync-api.test.mjs',
    'tests/api/content-api.test.mjs',
    'tests/worker/worker-retry.test.mjs',
    'tests/storage/json-repository.test.mjs',
    'tests/lexicon/release-builder.test.mjs',
    'tests/platform/legacy-cleanup.test.mjs',
    'tests/platform/registry-integrity.test.mjs',
    'tests/e2e/pwa-runtime-flow.test.mjs',
    'tests/pwa/service-worker-cache.test.mjs',
    'tests/api/sync-persistence-auth.test.mjs',
    'tests/api/content-file-repository.test.mjs',
    'tests/admin/admin-edit.test.mjs',
    'tests/lexicon/metadata-fields.test.mjs',
    'tests/platform/version-consistency.test.mjs',
    'tests/personal/personal-polish.test.mjs',
    'tests/personal/personal-doctor.test.mjs'
  ].map(file => ['node', [file]])
];
for (const [cmd, args] of commands) {
  console.log(`\n$ ${cmd} ${args.join(' ')}`);
  const result = spawnSync(cmd, args, { stdio:'inherit', shell:process.platform === 'win32' });
  if (result.status !== 0) process.exit(result.status || 1);
}
console.log('\nverify:complete ok');
