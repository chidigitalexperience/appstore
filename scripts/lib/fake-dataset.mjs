// Writes an invented dataset (apps.json, apps-awards.json, status.json and
// media/) from a list of app descriptions. Used by make-fixtures.mjs and
// make-demo.mjs. Needs rsvg-convert and ffmpeg.
//
// Each app in `apps` has the entry fields from schema/apps.schema.json except
// icon, screenshots, video and checks, plus:
//   color, letter   icon and screenshot colours and the icon's letter
//   shots           number of screenshots (1 to 5)
//   poster, mp4     whether to make a video poster and a hosted MP4 + captions
//   checks          [{ id, passed }]
//   stores          store links: ['App Store'], ['Google Play'] or both. Without
//                   `web: true` it is a native-only app: no web url, and its
//                   checks should be codeChecks().
//   web             with stores: keep the web url too (an app on the web and
//                   in the stores)
//   award           the award to show in apps-awards.json, or null

import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';

export const ALL_CHECKS = ['online', 'open-source', 'security-scan', 'data-matches'];
export const passAll = (fail = []) => ALL_CHECKS.map((id) => ({ id, passed: !fail.includes(id) }));
/** The checks a native app gets: the code checks, without online. */
export const codeChecks = (fail = []) =>
  passAll(fail).filter((c) => c.id !== 'online');

const STORE_URL = {
  'App Store': (a) => `https://apps.apple.com/app/example-${a.id.toLowerCase()}/id9000000${a.id.slice(3)}`,
  'Google Play': (a) => `https://play.google.com/store/apps/details?id=com.example.${a.id.toLowerCase().replace('-', '')}`,
};

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const SCREENS = ['Home', 'Details', 'Settings', 'List', 'Help'];

/**
 * @param {string} root  folder to write into (its media/ is replaced)
 * @param {object[]} apps
 * @param {object} o
 * @param {string} o.word          "Sample" or "Made-up": printed on images and in alt text
 * @param {string} o.generatedAt   generatedAt before the awards
 * @param {string} o.awardsAt      generatedAt after the awards
 * @param {string} o.lastRun       checks.lastRun for every entry
 * @param {object} o.status        status.json contents (without $schema)
 */
export function writeDataset(root, apps, o) {
  const media = join(root, 'media');
  const tmp = join(root, '.tmp');
  rmSync(media, { recursive: true, force: true });
  for (const d of ['icons', 'shots', 'posters', 'video']) mkdirSync(join(media, d), { recursive: true });
  mkdirSync(tmp, { recursive: true });

  const svgToPng = (svg, out, width) => {
    const f = join(tmp, 'x.svg');
    writeFileSync(f, svg);
    execFileSync('rsvg-convert', ['-w', String(width), '-o', out, f]);
  };

  for (const a of apps) {
    const id = a.id.toLowerCase();
    svgToPng(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" fill="${a.color}"/>` +
        `<text x="256" y="340" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-weight="700" font-size="250" fill="#fff">${a.letter}</text></svg>`,
      join(media, 'icons', `${id}.png`), 512);
    a.icon = `icons/${id}.png`;

    a.screenshots = [];
    for (let i = 1; i <= a.shots; i++) {
      const rows = Array.from({ length: 6 }, (_, r) =>
        `<rect x="24" y="${190 + r * 96}" width="342" height="76" rx="12" fill="#f4f6f8"/>` +
        `<rect x="40" y="${210 + r * 96}" width="${140 + ((r * 37 + i * 19) % 150)}" height="14" rx="7" fill="#c7ced6"/>` +
        `<rect x="40" y="${236 + r * 96}" width="${90 + ((r * 53 + i * 11) % 120)}" height="12" rx="6" fill="#dde2e7"/>`).join('');
      svgToPng(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 390 844"><rect width="390" height="844" fill="#fff"/>` +
          `<rect width="390" height="150" fill="${a.color}"/>` +
          `<text x="24" y="80" font-family="Helvetica, Arial, sans-serif" font-weight="700" font-size="30" fill="#fff">${esc(a.name)}</text>` +
          `<text x="24" y="118" font-family="Helvetica, Arial, sans-serif" font-size="20" fill="#fff">${SCREENS[i - 1]}</text>` +
          rows +
          `<text x="195" y="810" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="18" fill="#55606b">${o.word} screenshot ${i}</text></svg>`,
        join(media, 'shots', `${id}-${i}.png`), 390);
      a.screenshots.push({ src: `shots/${id}-${i}.png`, alt: `${o.word} screenshot ${i} of ${a.name}: the ${SCREENS[i - 1].toLowerCase()} screen, a coloured header above a list of placeholder rows.` });
    }

    let poster = null;
    if (a.poster || a.mp4) {
      const png = join(tmp, `${id}-poster.png`);
      svgToPng(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720"><rect width="1280" height="720" fill="${a.color}"/>` +
          `<text x="640" y="340" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-weight="700" font-size="96" fill="#fff">${esc(a.name)}</text>` +
          `<text x="640" y="430" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="44" fill="#fff">${o.word} walkthrough video</text></svg>`,
        png, 1280);
      if (a.poster) {
        execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', png, '-vf', 'scale=960:540', '-q:v', '4', join(media, 'posters', `${id}.jpg`)]);
        poster = `posters/${id}.jpg`;
      }
      if (a.mp4) {
        execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-loop', '1', '-i', png, '-t', '3', '-r', '10',
          '-vf', 'scale=640:360', '-pix_fmt', 'yuv420p', '-c:v', 'libx264', '-movflags', '+faststart', join(media, 'video', `${id}.mp4`)]);
        writeFileSync(join(media, 'video', `${id}.vtt`),
          `WEBVTT\n\n00:00.000 --> 00:03.000\nThis is a ${o.word.toLowerCase()} walkthrough video for ${a.name}.\n`);
      }
    }
    a.video = {
      url: `https://video.example.com/watch/${id}`,
      poster,
      mp4: a.mp4 ? `video/${id}.mp4` : null,
      captions: a.mp4 ? `video/${id}.vtt` : null
    };
  }
  rmSync(tmp, { recursive: true, force: true });

  const entry = (a, withAward) => ({
    id: a.id, name: a.name, tagline: a.tagline, summary: a.summary, description: a.description,
    icon: a.icon,
    url: a.stores && !a.web ? null : `https://${a.id.toLowerCase()}.apps.example.com/`,
    ...(a.stores ? { stores: a.stores.map((store) => ({ store, url: STORE_URL[store](a) })) } : {}),
    video: a.video,
    screenshots: a.screenshots, audience: a.audience, team: a.team, repo: a.repo,
    accessibility: a.accessibility, ai: a.ai, data: a.data,
    checks: { lastRun: o.lastRun, items: a.checks },
    award: withAward ? a.award : null
  });

  const file = (revision, announced) => ({
    $schema: '../schema/apps.schema.json',
    schemaVersion: 1,
    edition: 'chi2027',
    revision,
    generatedAt: announced ? o.awardsAt : o.generatedAt,
    awardsAnnounced: announced,
    apps: apps.map((a) => entry(a, announced))
  });

  const write = (name, data) => writeFileSync(join(root, name), JSON.stringify(data, null, 2) + '\n');
  write('apps.json', file(1, false));
  write('apps-awards.json', file(2, true));
  write('status.json', { $schema: '../schema/status.schema.json', ...o.status });
}
