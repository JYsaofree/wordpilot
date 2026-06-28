import { spawnSync } from 'node:child_process';

const commands = [
  ['node', ['scripts/check-syntax.mjs']],
  ['node', ['scripts/check-dist.mjs'], { optional: true }]
];

for (const [cmd, args, opts = {}] of commands) {
  const result = spawnSync(cmd, args, { encoding: 'utf8' });
  if (result.status !== 0) {
    if (opts.optional && /dist directory|missing required file/i.test(result.stderr + result.stdout)) continue;
    console.error(result.stderr || result.stdout);
    process.exit(result.status || 1);
  }
  process.stdout.write(result.stdout || '');
}
console.log('project checks ok');
