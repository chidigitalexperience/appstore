// npm run check:data  — validate DATA_DIR/APPS_FILE without building.
import { loadData } from './data.mjs';

try {
  const { data, warnings, dataDir } = loadData();
  console.log(`OK: ${data.apps.length} apps, revision ${data.revision}, from ${dataDir}`);
  for (const w of warnings) console.log(`warning: ${w}`);
} catch (e) {
  console.error(e.message);
  process.exit(1);
}
