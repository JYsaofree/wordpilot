import { defineConfig } from 'vite';

// Relative base makes the same build work on GitHub Pages project sites
// such as https://user.github.io/repo/ and on local static hosts.
export default defineConfig({
  appType: 'spa',
  base: process.env.GITHUB_PAGES_BASE || './',
  server: { host: '0.0.0.0' },
  preview: { host: '0.0.0.0' },
  build: {
    target: 'es2020',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('/src/training/')) return 'training';
          if (id.includes('/src/analytics/')) return 'analytics';
          if (id.includes('/src/lexicon/')) return 'lexicon';
          return undefined;
        },
      },
    },
  },
});
