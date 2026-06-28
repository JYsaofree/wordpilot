import { spawnSync } from 'node:child_process';

const commands = [
  ['node', ['scripts/check-all.mjs']],
  ['node', ['scripts/check-gold-quality.mjs']],
  ...[
    'tests/example-quality.test.mjs',
    'tests/training-engine.test.mjs',
    'tests/analytics-engine.test.mjs',
    'tests/srs.test.mjs',
    'tests/lexicon-normalizer.test.mjs',
    'tests/analytics-report.test.mjs',
    'tests/training-session.test.mjs',
    'tests/platform-services.test.mjs',
    'tests/admin-workflow.test.mjs',
    'tests/pwa-build.test.mjs',
    'tests/complete-platform.test.mjs',
    'tests/e2e/pwa-smoke.test.mjs',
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
    'tests/personal/personal-polish.test.mjs'
  ].map(file => ['node', [file]]),
  ['node', ['scripts/check-gold-quality.mjs']],
  ['node', ['node_modules/vite/bin/vite.js', 'build']],
  ['node', ['scripts/fix-pwa-html.mjs']],
  ['node', ['scripts/copy-static.mjs']],
  ['node', ['scripts/generate-sw.mjs']],
  ['node', ['scripts/check-dist.mjs']],
  ['node', ['--check', 'dist/sw.js']],
  ['node', ['scripts/check-platform.mjs']],
  ['node', ['scripts/count-effective-code.mjs']],
  ['node', ['scripts/check-syntax.mjs']],
  ['node', ['scripts/check-generated-bloat.mjs']],
  ['node', ['scripts/check-registry-integrity.mjs']],
  ['npm', ['audit', '--audit-level=high']]
];

for (const [cmd, args] of commands) {
  console.log(`\n$ ${cmd} ${args.join(' ')}`);
  const result = spawnSync(cmd, args, { stdio:'inherit', shell:process.platform === 'win32' });
  if (result.status !== 0) process.exit(result.status || 1);
}
console.log('\nverify:release ok');
