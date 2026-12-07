// Generates the development fixtures in fixtures/: apps.json (before the
// award announcement), apps-awards.json (after), status.json and media/.
//
// Every entry is invented. IDs are DX-9xx, URLs use example.com/example.org,
// people are placeholders. Nothing here comes from judgekit.
//
//   node scripts/make-fixtures.mjs        (needs rsvg-convert and ffmpeg)

import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'fixtures');
const media = join(root, 'media');
const tmp = join(root, '.tmp');
rmSync(media, { recursive: true, force: true });
for (const d of ['icons', 'shots', 'posters', 'video']) mkdirSync(join(media, d), { recursive: true });
mkdirSync(tmp, { recursive: true });

const ALL_CHECKS = ['no-login', 'online', 'open-source', 'security-scan', 'data-matches'];
const passAll = (fail = []) => ALL_CHECKS.map((id) => ({ id, passed: !fail.includes(id) }));

const LONG = [
  'This is a sample entry for developing the showcase. It is not a real app.',
  'Poster Path plans a walking route through the poster sessions. You pick the topics you care about, and it orders the boards so you never double back across the hall. Each stop shows the poster title, the authors who will be standing there and when, and a one-line reason it matched your topics.',
  'We built it because poster sessions at a large conference are crowded and short. Most people walk the first aisle, run out of time and miss the boards they would have liked most. A route that respects the floor plan saves a surprising amount of walking.',
  'The route is worked out on your phone from the public programme feed. Nothing about your choices leaves the device. If you lose signal in the hall, the last route you planned still works, and it updates when you are back online.',
  'You can mark a poster as seen, skip it, or move it to the end. The route redraws as you go. If a poster is cancelled or moved in the programme feed, the app tells you and adjusts the route.',
  'There is a large-text mode, a high-contrast floor plan, and a list view that works without the map at all. The list view is the default with a screen reader. Every control is at least 44 pixels and can be reached from the keyboard.',
  'This paragraph exists to make the description long, so we can check how the page handles a team using most of its 500 words. It should wrap cleanly, keep a readable line length, and not push the team or data sections out of reach.',
  'One more paragraph of filler for the same reason. Long descriptions are common in real entries, and the page has to stay calm and easy to scan when they turn up.'
].join('\n\n');

const apps = [
  {
    id: 'DX-901', name: 'Wayfinder', color: '#294270', letter: 'W',
    tagline: 'Step-by-step routes between rooms, with step-free options.',
    summary: 'Sample entry. Turn-by-turn directions between session rooms that avoid stairs when you ask.',
    description: 'This is a sample entry for developing the showcase. It is not a real app.\n\nWayfinder gives you step-by-step directions from where you are to the room of your next session. Choose step-free routes to avoid stairs and escalators.\n\nRoutes are saved on your phone so they work when the venue Wi-Fi does not.',
    audience: ['Everyone', 'Access needs'],
    team: { name: 'Example Team Alpha', country: 'United Kingdom', members: [
      { name: 'Alex Example', affiliation: 'Example University', profileUrl: 'https://example.org/people/alex-example' },
      { name: 'Sam Sample', affiliation: 'Sample Institute of Technology', profileUrl: null },
      { name: 'Jo Placeholder', affiliation: null, profileUrl: 'https://example.org/~jo' }
    ] },
    repo: { url: 'https://example.com/git/example-team-alpha/wayfinder', licence: 'MIT', libraries: ['Leaflet', 'OpenStreetMap tiles', 'Workbox'] },
    accessibility: 'Works with screen readers and with large system text. Step-free routes for wheelchair users. High-contrast map mode. Every map view also has a text list of steps.',
    ai: 'No AI or LLM components.',
    data: [
      { item: 'Saved routes', handling: 'On your phone only', where: 'phone' },
      { item: 'Step-free preference', handling: 'On your phone only', where: 'phone' }
    ],
    checks: passAll(), shots: 3, poster: true, mp4: false,
    award: 'Best for inclusion and accessibility'
  },
  {
    id: 'DX-902', name: 'Session Swap', color: '#0a5794', letter: 'S',
    tagline: 'Build your schedule and spot clashes before they happen.',
    summary: 'Sample entry. A personal schedule that warns you when two sessions you picked overlap.',
    description: 'This is a sample entry for developing the showcase. It is not a real app.\n\nPick sessions from the programme and Session Swap lays them out by day. When two overlap it shows you both and suggests the nearest alternative time for one of them.',
    audience: ['Everyone', 'First-timers'],
    team: { name: 'Example Team Beta', country: 'Canada', members: [
      { name: 'Rin Testcase', affiliation: 'Example College', profileUrl: 'https://example.org/rin' },
      { name: 'Max Mockup', affiliation: 'Example College', profileUrl: null }
    ] },
    repo: { url: 'https://example.com/git/example-team-beta/session-swap', licence: 'Apache-2.0', libraries: ['Preact', 'date-fns'] },
    accessibility: 'Schedule is a plain list that screen readers read in time order. Clash warnings are text, not colour alone.',
    ai: 'No AI or LLM components.',
    data: [
      { item: 'Chosen sessions', handling: 'Synced to the team’s server so you can use two devices', where: 'team' },
      { item: 'Sync code', handling: 'Random code, no name or email', where: 'team' }
    ],
    checks: passAll(), shots: 4, poster: true, mp4: false,
    award: 'Best user experience'
  },
  {
    id: 'DX-903', name: 'First Day', color: '#c0392b', letter: 'F',
    tagline: 'A guided first morning at CHI: badges, rooms and coffee.',
    summary: 'Sample entry. A short checklist that walks first-time attendees through their first morning.',
    description: 'This is a sample entry for developing the showcase. It is not a real app.\n\nFirst Day is a checklist for your first morning: where to collect your badge, how to read the programme, where the coffee is, and which welcome sessions are on.',
    audience: ['First-timers', 'Students'],
    team: { name: 'Example Team Gamma', country: 'Australia', members: [
      { name: 'Kit Fixture', affiliation: 'Example University', profileUrl: null }
    ] },
    repo: { url: 'https://example.com/git/example-team-gamma/first-day', licence: 'MIT', libraries: [] },
    accessibility: 'Single-column checklist with large tap targets. Supports dark mode and reduced motion.',
    ai: 'No AI or LLM components.',
    data: [],
    checks: passAll(), shots: 3, poster: true, mp4: true, award: null
  },
  {
    id: 'DX-904', name: 'Meet Halfway', color: '#6c3483', letter: 'M',
    tagline: 'Match with people who share your research interests.',
    summary: 'Sample entry. Suggests people to meet based on the topics of the papers you save.',
    description: 'This is a sample entry for developing the showcase. It is not a real app.\n\nSave a few papers you like and Meet Halfway suggests authors with similar work who are at the conference, with a session where you could catch them.',
    audience: ['First-timers', 'Students'],
    team: { name: 'Example Team Delta', country: 'Germany', members: [] },
    repo: { url: 'https://example.com/git/example-team-delta/meet-halfway', licence: 'GPL-3.0-only', libraries: ['Svelte', 'A hosted embedding model'] },
    accessibility: 'Suggestions are a list of cards with headings, so screen reader users can jump between people.',
    ai: 'Uses a hosted embedding model to compare paper abstracts from the public programme feed. Your saved papers are sent to the model provider to be compared.',
    data: [
      { item: 'Saved papers', handling: 'Sent to the model provider to find matches', where: 'third-party' },
      { item: 'Saved papers', handling: 'Stored on your phone', where: 'phone' }
    ],
    checks: passAll(['security-scan']), shots: 3, poster: true, mp4: false,
    award: 'Most innovative'
  },
  {
    id: 'DX-905', name: 'Poster Path', color: '#1e7a6e', letter: 'P',
    tagline: 'Plan a route through the poster sessions by topic.',
    summary: 'Sample entry. Orders the poster boards you care about into one walking route.',
    description: LONG,
    audience: ['Everyone', 'Students'],
    team: { name: 'Example Team Epsilon with a Deliberately Long Team Name', country: 'Japan', members: [
      { name: 'Pat Example-Longname', affiliation: 'Department of Sample Studies, Example University of Technology and Design', profileUrl: 'https://example.org/pat' },
      { name: 'Lee Sample', affiliation: 'Example Labs', profileUrl: null },
      { name: 'Dana Dummy', affiliation: 'Example Labs', profileUrl: null },
      { name: 'Noor Placeholder', affiliation: 'Example University', profileUrl: 'https://example.org/noor' }
    ] },
    repo: { url: 'https://example.com/git/example-team-epsilon/poster-path', licence: 'MIT', libraries: ['Vue', 'D3', 'IndexedDB wrapper', 'Floor plan from the venue (public)'] },
    accessibility: 'List view without the map, the default with a screen reader. Large-text mode and a high-contrast floor plan.',
    ai: 'No AI or LLM components.',
    data: [{ item: 'Chosen topics and route', handling: 'On your phone only', where: 'phone' }],
    checks: passAll(), shots: 5, poster: true, mp4: false, award: null
  },
  {
    id: 'DX-906', name: 'Quiet Room', color: '#7d5a00', letter: 'Q',
    tagline: 'Find calm spaces and see how busy each room is.',
    summary: 'Sample entry. A map of quiet spaces with a rough guide to how full each one is.',
    description: 'This is a sample entry for developing the showcase. It is not a real app.\n\nQuiet Room lists the calm spaces in the venue and shows a rough guide to how busy each one is, based on check-ins from other attendees.',
    audience: ['Access needs', 'Everyone'],
    team: { name: 'Example Team Zeta', country: null, members: [
      { name: 'Ash Sample', affiliation: 'Example Institute', profileUrl: null }
    ] },
    repo: { url: 'https://example.com/git/example-team-zeta/quiet-room', licence: 'BSD-3-Clause', libraries: ['React', 'A hosted analytics service'] },
    accessibility: 'Busy levels are shown as words as well as colour. Works with screen readers and system text size.',
    ai: 'No AI or LLM components.',
    data: [
      { item: 'Room check-ins', handling: 'Sent to the team’s server without your name', where: 'team' },
      { item: 'Usage statistics', handling: 'Sent to an analytics service', where: 'third-party' }
    ],
    checks: passAll(), shots: 2, poster: true, mp4: false, award: null
  },
  {
    id: 'DX-907', name: 'Caption Live', color: '#a5275c', letter: 'C',
    tagline: 'Live captions for sessions, on your own screen.',
    summary: 'Sample entry. Shows the session’s live captions on your phone, with adjustable text size.',
    description: 'This is a sample entry for developing the showcase. It is not a real app.\n\nCaption Live shows the live captions for the session you are in on your own phone, so you can sit anywhere and set the text size you need.',
    audience: ['Access needs', 'First-timers'],
    team: { name: 'Example Team Eta', country: 'Brazil', members: [
      { name: 'Ari Testperson', affiliation: 'Example University', profileUrl: 'https://example.org/ari' }
    ] },
    repo: { url: 'https://example.com/git/example-team-eta/caption-live', licence: 'MIT', libraries: ['Web Speech API'] },
    accessibility: 'Text size up to 300%. High-contrast and dyslexia-friendly display options. Captions can be paused and scrolled back.',
    ai: 'Uses the browser’s built-in speech recognition where the session has no human captioner.',
    data: [],
    checks: passAll(), shots: 3, poster: false, mp4: false, award: null
  }
];

// ---------------------------------------------------------------- media

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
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

  const screens = ['Home', 'Details', 'Settings', 'List', 'Help'];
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
        `<text x="24" y="118" font-family="Helvetica, Arial, sans-serif" font-size="20" fill="#fff">${screens[i - 1]}</text>` +
        rows +
        `<text x="195" y="810" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="18" fill="#55606b">Sample screenshot ${i}</text></svg>`,
      join(media, 'shots', `${id}-${i}.png`), 390);
    a.screenshots.push({ src: `shots/${id}-${i}.png`, alt: `Sample screenshot ${i} of ${a.name}: the ${screens[i - 1].toLowerCase()} screen, a coloured header above a list of placeholder rows.` });
  }

  let poster = null;
  if (a.poster || a.mp4) {
    const png = join(tmp, `${id}-poster.png`);
    svgToPng(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720"><rect width="1280" height="720" fill="${a.color}"/>` +
        `<text x="640" y="340" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-weight="700" font-size="96" fill="#fff">${esc(a.name)}</text>` +
        `<text x="640" y="430" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="44" fill="#fff">Sample walkthrough video</text></svg>`,
      png, 1280);
    if (a.poster) {
      execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', png, '-vf', 'scale=960:540', '-q:v', '4', join(media, 'posters', `${id}.jpg`)]);
      poster = `posters/${id}.jpg`;
    }
    if (a.mp4) {
      execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-loop', '1', '-i', png, '-t', '3', '-r', '10',
        '-vf', 'scale=640:360', '-pix_fmt', 'yuv420p', '-c:v', 'libx264', '-movflags', '+faststart', join(media, 'video', `${id}.mp4`)]);
      writeFileSync(join(media, 'video', `${id}.vtt`),
        `WEBVTT\n\n00:00.000 --> 00:03.000\nThis is a sample walkthrough video for ${a.name}.\n`);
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

// ---------------------------------------------------------------- json

const entry = (a, withAward) => ({
  id: a.id, name: a.name, tagline: a.tagline, summary: a.summary, description: a.description,
  icon: a.icon, url: `https://${a.id.toLowerCase()}.apps.example.com/`, video: a.video,
  screenshots: a.screenshots, audience: a.audience, team: a.team, repo: a.repo,
  accessibility: a.accessibility, ai: a.ai, data: a.data,
  checks: { lastRun: '2027-04-20', items: a.checks },
  award: withAward ? a.award : null
});

const file = (revision, announced) => ({
  $schema: '../schema/apps.schema.json',
  schemaVersion: 1,
  edition: 'chi2027',
  revision,
  generatedAt: announced ? '2027-05-13T18:30:00-04:00' : '2027-04-21T10:00:00+01:00',
  awardsAnnounced: announced,
  apps: apps.map((a) => entry(a, announced))
});

const write = (name, data) => writeFileSync(join(root, name), JSON.stringify(data, null, 2) + '\n');
write('apps.json', file(1, false));
write('apps-awards.json', file(2, true));
write('status.json', {
  $schema: '../schema/status.schema.json',
  generatedAt: '2027-05-12T09:00:00-04:00',
  apps: Object.fromEntries(apps.map((a) => [a.id, { online: a.id !== 'DX-906' }]))
});
console.log(`Wrote ${apps.length} fixture entries to ${root}`);
