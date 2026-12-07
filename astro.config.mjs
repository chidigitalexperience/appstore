// @ts-check
import { defineConfig } from 'astro/config';
import { fileURLToPath } from 'node:url';

process.env.SHOWCASE_ROOT = fileURLToPath(new URL('.', import.meta.url));
const { loadData, syncMedia } = await import('./scripts/data.mjs');

// Validate the data and copy its media into public/media before anything
// builds. A schema or data error stops here.
const { dataDir, warnings, isSample } = loadData();
syncMedia(dataDir);
for (const w of warnings) console.warn(`[showcase data] warning: ${w}`);
if (isSample) console.warn('[showcase data] using the sample fixtures, not real entries');

export default defineConfig({
  site: 'https://apps.chidigitalexperience.org',
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'auto' },
  devToolbar: { enabled: false },
});
