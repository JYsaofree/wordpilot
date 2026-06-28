# WordPilot v29 Release Notes

v29 focuses on turning the v28 platform shell into a release-gated platform foundation.

## What changed

- Fixed `npm ci` by regenerating the workspace-aware lock file.
- Fixed `scripts/generate-sw.mjs` so built `dist/sw.js` is valid JavaScript after every build.
- Added `node --check dist/sw.js` and built asset syntax checks to the PWA release gate.
- Added real platform service modules:
  - `services/sync-api`: pull/push envelope and conflict merge service.
  - `services/content-api`: release creation and release diff.
  - `services/worker`: queue/job runner with retry state.
  - `apps/admin-studio`: audit dashboard and release preparation workflow.
- Added real package entrypoints:
  - `packages/core`: word/review/training domain models.
  - `packages/srs`: scheduling and training weakness feedback.
  - `packages/training`: question creation, answer grading, recommended modes.
  - `packages/lexicon`: record audit and release normalization.
  - `packages/storage`: memory repository and backup validation.
- Added platform tests for admin workflow, sync/content/worker service behavior, and PWA build guard.

## Release gate

Run:

```bash
npm ci
npm run verify:release
```

The release gate includes syntax checks, gold lexicon quality checks, unit tests, platform tests, Vite build, PWA dist checks, Service Worker syntax checks, platform structure checks, and high-level dependency audit.

## Honest status

This is a 100K+ platform-scale repository with a working PWA and real platform entrypoints. The cloud services and admin studio are now executable foundations, not final production services. The next engineering target is to reduce reliance on `src/legacy/app-core.js` and progressively replace generated platform scaffolds with fully wired modules.
