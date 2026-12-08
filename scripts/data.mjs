// Loads and validates the showcase data. Used by the build (astro.config.mjs,
// src/lib/data.ts) and by `npm run check:data`. Any error stops the build.
//
//   DATA_DIR   folder holding apps.json, status.json (optional) and media/.
//              Default: fixtures (the fake development entries). demo is a
//              fuller made-up set for test deploys. Both show a banner.
//   APPS_FILE  file name inside DATA_DIR. Default: apps.json.
//              Use apps-awards.json with the fixtures to see the award state.

import { readFileSync, existsSync, cpSync, rmSync, mkdirSync, openSync, readSync, closeSync } from 'node:fs';
import { join, resolve, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';

// Set by astro.config.mjs, because the build bundles this file elsewhere.
export const ROOT = process.env.SHOWCASE_ROOT || resolve(dirname(fileURLToPath(import.meta.url)), '..');

export function dataConfig() {
  const dataDir = resolve(ROOT, process.env.DATA_DIR || 'fixtures');
  const appsFile = process.env.APPS_FILE || 'apps.json';
  return { dataDir, appsFile, isSample: ['fixtures', 'demo'].includes(basename(dataDir)) };
}

const readJson = (p) => JSON.parse(readFileSync(p, 'utf8'));

function validator(schemaFile) {
  const ajv = new Ajv2020({ allErrors: true, strict: true, strictTypes: false });
  addFormats(ajv);
  return ajv.compile(readJson(join(ROOT, 'schema', schemaFile)));
}

const fmt = (errors) =>
  errors.map((e) => `  ${e.instancePath || '(root)'} ${e.message}${e.params?.additionalProperty ? `: "${e.params.additionalProperty}"` : ''}`).join('\n');

/** PNG width and height from the IHDR chunk, or null for other formats. */
function pngSize(file) {
  const fd = openSync(file, 'r');
  const b = Buffer.alloc(24);
  readSync(fd, b, 0, 24, 0);
  closeSync(fd);
  if (b.toString('ascii', 1, 4) !== 'PNG') return null;
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
}

export function loadData() {
  const { dataDir, appsFile, isSample } = dataConfig();
  const errors = [];
  const warnings = [];

  const appsPath = join(dataDir, appsFile);
  if (!existsSync(appsPath)) throw new Error(`No data file at ${appsPath}`);
  const data = readJson(appsPath);
  const checkApps = validator('apps.schema.json');
  if (!checkApps(data)) throw new Error(`${appsPath} does not match schema/apps.schema.json:\n${fmt(checkApps.errors)}`);

  const statusPath = join(dataDir, 'status.json');
  let status = { generatedAt: null, apps: {} };
  if (existsSync(statusPath)) {
    status = readJson(statusPath);
    const checkStatus = validator('status.schema.json');
    if (!checkStatus(status)) throw new Error(`${statusPath} does not match schema/status.schema.json:\n${fmt(checkStatus.errors)}`);
  }
  delete data.$schema;
  delete status.$schema;

  const ids = new Set();
  for (const app of data.apps) {
    const where = app.id;
    if (ids.has(app.id)) errors.push(`${where}: duplicate id`);
    ids.add(app.id);

    const checkIds = app.checks.items.map((c) => c.id);
    if (new Set(checkIds).size !== checkIds.length) errors.push(`${where}: a check id appears twice`);
    // Web apps get four checks, native apps (no web url) the three code checks:
    // the online check loads a web address, which a store listing does not
    // have. no-login may still come from judgekit; the site ignores it.
    const native = app.url === null;
    const stores = (app.stores ?? []).map((s) => s.store);
    if (new Set(stores).size !== stores.length) errors.push(`${where}: a store is listed twice`);
    if (native && checkIds.includes('online')) errors.push(`${where}: native app has an online check; it only applies to web apps`);
    const shown = checkIds.filter((id) => id !== 'no-login').length;
    const expected = native ? 3 : 4;
    if (shown < expected) warnings.push(`${where}: only ${shown} of ${expected} checks present`);

    const files = [app.icon, app.video.poster, app.video.mp4, app.video.captions, ...app.screenshots.map((s) => s.src)].filter(Boolean);
    for (const f of files) {
      if (!existsSync(join(dataDir, 'media', f))) errors.push(`${where}: media file missing: media/${f}`);
    }
    const iconFile = join(dataDir, 'media', app.icon);
    if (existsSync(iconFile)) {
      const size = pngSize(iconFile);
      if (size && (size.w !== size.h || size.w < 512)) errors.push(`${where}: icon must be square and at least 512 px (is ${size.w}×${size.h})`);
    }
    if (app.video.mp4 && !app.video.captions) errors.push(`${where}: hosted MP4 has no captions; add video.captions or set mp4 to null`);
    if (app.screenshots.length < 3) warnings.push(`${where}: ${app.screenshots.length} screenshots (3 to 5 expected)`);
    if (!app.video.poster) warnings.push(`${where}: no video poster`);
    if (data.awardsAnnounced === false && app.award) errors.push(`${where}: award set before the announcement`);
  }
  // A count, not IDs: judgekit's feed covers every accepted entry, and this log is public.
  const extra = Object.keys(status.apps).filter((id) => !ids.has(id)).length;
  if (extra) warnings.push(`status.json: ${extra} entr${extra === 1 ? 'y is' : 'ies are'} not in ${appsFile} (left out of the published status)`);

  if (errors.length) throw new Error(`Data errors in ${appsPath}:\n  ${errors.join('\n  ')}`);
  return { data, status, warnings, dataDir, isSample };
}

/** Copies DATA_DIR/media into public/media so the site serves its own copies. */
export function syncMedia(dataDir) {
  const target = join(ROOT, 'public', 'media');
  rmSync(target, { recursive: true, force: true });
  mkdirSync(target, { recursive: true });
  const src = join(dataDir, 'media');
  if (existsSync(src)) cpSync(src, target, { recursive: true });
}
