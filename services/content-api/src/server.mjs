import { createContentServer, createFileContentRepository } from './index.mjs';
const port = Number(process.env.PORT || process.env.CONTENT_PORT || 4175);
const releaseDir = process.env.WORDPILOT_CONTENT_DIR || 'data/content/releases';
createContentServer(createFileContentRepository(releaseDir)).listen(port, () => {
  console.log(`WordPilot content-api listening on http://localhost:${port}`);
});
