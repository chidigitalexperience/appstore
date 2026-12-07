// npm run check:dist — after a build, check that dist/ only loads its own
// files, sets no cookies, and publishes data that matches the schemas.
// Links *to* other sites (apps, repos, videos, profiles) are fine; loading
// anything *from* them is not.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';
import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import { ROOT } from './data.mjs';

const dist = join(ROOT, 'dist');
const files = [];
const walk = (d) => {
  for (const f of readdirSync(d)) {
    const p = join(d, f);
    if (statSync(p).isDirectory()) walk(p);
    else files.push(p);
  }
};
walk(dist);

const problems = [];
for (const f of files.filter((f) => ['.html', '.css', '.js'].includes(extname(f)))) {
  const text = readFileSync(f, 'utf8');
  const rel = f.slice(dist.length + 1);
  const loads = [
    ...text.matchAll(/<(?:script|img|source|video|audio|iframe|embed)\b[^>]*\bsrc=["']([^"']+)/gi),
    ...text.matchAll(/<video\b[^>]*\bposter=["']([^"']+)/gi),
    ...text.matchAll(/<link\b[^>]*\bhref=["']([^"']+)/gi),
    ...text.matchAll(/url\(\s*["']?([^"')]+)/gi),
    ...text.matchAll(/@import\s+["']([^"']+)/gi),
  ].map((m) => m[1]);
  for (const u of loads) {
    if (/^(https?:)?\/\//i.test(u)) problems.push(`${rel}: loads from another site: ${u}`);
  }
  if (/<iframe\b/i.test(text)) problems.push(`${rel}: has an iframe`);
  if (/document\.cookie|localStorage|sessionStorage/.test(text)) problems.push(`${rel}: uses cookies or storage`);
  if (/googleapis|gstatic|googletagmanager|google-analytics|plausible|matomo/i.test(text)) problems.push(`${rel}: mentions a third-party service`);
}

const ajv = new Ajv2020({ allErrors: true, strictTypes: false });
addFormats(ajv);
const schema = (n) => JSON.parse(readFileSync(join(ROOT, 'schema', n), 'utf8'));
const checkApps = ajv.compile(schema('apps.schema.json'));
const checkStatus = ajv.compile(schema('status.schema.json'));
const json = (p) => JSON.parse(readFileSync(join(dist, p), 'utf8'));
if (!checkApps(json('data/apps.json'))) problems.push('data/apps.json does not match the schema');
if (!checkStatus(json('data/status.json'))) problems.push('data/status.json does not match the schema');
const version = json('data/version.json');
const rev = `data/revisions/${String(version.revision).padStart(3, '0')}.json`;
if (!files.includes(join(dist, rev))) problems.push(`${rev} is missing`);

if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log(`OK: ${files.length} files in dist/, nothing loaded from other sites, data matches the schemas.`);
