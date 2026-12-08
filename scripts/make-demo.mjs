// Generates demo/: a fuller invented dataset for deploying a test version of
// the showcase. 24 entries, about the size of a real accepted cohort, so the
// home page, shelves and filters look as they will at CHI.
//
// Four are on app stores: Wayfinder (web and both stores), Walk & Talk (both
// stores), Jet Lag Coach (App Store) and Badge Swap (Google Play).
//
// Every entry is made up. IDs are DX-931 to DX-954, URLs use example.com and
// example.org, people are placeholders. Nothing here comes from judgekit.
// Builds from demo/ show the test banner and are noindex, like the fixtures.
//
//   node scripts/make-demo.mjs        (needs rsvg-convert and ffmpeg)

import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { writeDataset, passAll, codeChecks } from './lib/fake-dataset.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'demo');

const FIRST = ['Alex', 'Sam', 'Jo', 'Rin', 'Max', 'Kit', 'Pat', 'Lee', 'Dana', 'Noor', 'Ash', 'Ari', 'Remy', 'Toni', 'Quinn', 'Sky', 'Robin', 'Jules', 'Morgan', 'Casey'];
const LAST = ['Example', 'Sample', 'Placeholder', 'Testcase', 'Mockup', 'Fixture', 'Dummy', 'Demo', 'Stub', 'Specimen'];
const ORGS = ['Example University', 'Sample Institute of Technology', 'Example College', 'Example Labs', 'Demo University', null];

let n = 0;
/** `count` placeholder members; every third has a profile link, some have no affiliation. */
const members = (count) => Array.from({ length: count }, () => {
  const i = n++;
  const name = `${FIRST[i % FIRST.length]} ${LAST[(i * 3) % LAST.length]}`;
  return {
    name,
    affiliation: ORGS[i % ORGS.length],
    profileUrl: i % 3 === 0 ? `https://example.org/people/${name.toLowerCase().replace(/ /g, '-')}` : null
  };
});

const MADE_UP = 'Made-up app for the test version of the showcase. It does not exist.';
const phone = (item) => ({ item, handling: 'On your phone only', where: 'phone' });
const team = (item, handling = 'Sent to the team’s server') => ({ item, handling, where: 'team' });
const third = (item, handling) => ({ item, handling, where: 'third-party' });
const NO_AI = 'No AI or LLM components.';

// [name, colour, tagline, summary, body, audience, extra]
const list = [
  ['Wayfinder', '#294270', 'Step-by-step routes between rooms, with step-free options.',
    'Directions from where you are to your next session, avoiding stairs when you ask.',
    'Choose a session and Wayfinder gives you directions from where you are. Turn on step-free routes to avoid stairs and escalators. Routes are saved on your phone, so they still work when the venue Wi-Fi does not.',
    ['Everyone', 'Access needs'],
    { stores: ['App Store', 'Google Play'], web: true, country: 'United Kingdom', size: 3, licence: 'MIT', libs: ['Leaflet', 'Workbox'], data: [phone('Saved routes'), phone('Step-free preference')],
      a11y: 'Works with screen readers and large system text. Every map view also has a text list of steps.', award: 'Best for inclusion and accessibility' }],
  ['Session Swap', '#0a5794', 'Build your schedule and spot clashes before they happen.',
    'A personal schedule that warns you when two sessions you picked overlap.',
    'Pick sessions from the programme and Session Swap lays them out by day. When two overlap it shows both and suggests another time for one of them.',
    ['Everyone', 'First-timers'],
    { country: 'Canada', size: 2, licence: 'Apache-2.0', libs: ['Preact', 'date-fns'], data: [team('Chosen sessions', 'Synced to the team’s server so you can use two devices')],
      a11y: 'The schedule is a plain list read in time order. Clash warnings are text, not colour alone.', award: 'Best user experience' }],
  ['First Day', '#b03a2e', 'A guided first morning at CHI: badges, rooms and coffee.',
    'A short checklist that walks first-time attendees through their first morning.',
    'First Day is a checklist for your first morning: where to collect your badge, how to read the programme, where the coffee is and which welcome sessions are on.',
    ['First-timers', 'Students'],
    { country: 'Australia', size: 1, licence: 'MIT', libs: [], data: [], mp4: true,
      a11y: 'Single-column checklist with large tap targets. Supports dark mode and reduced motion.' }],
  ['Meet Halfway', '#6c3483', 'Find people who share your research interests.',
    'Suggests people to meet based on the papers you save.',
    'Save a few papers you like and Meet Halfway suggests authors with similar work who are at the conference, with a session where you could catch them.',
    ['First-timers', 'Students'],
    { country: 'Germany', size: 0, licence: 'GPL-3.0-only', libs: ['Svelte'], ai: 'Uses a hosted embedding model to compare abstracts from the public programme. Your saved papers are sent to the model provider.',
      data: [third('Saved papers', 'Sent to the model provider to find matches'), phone('Saved papers')],
      a11y: 'Suggestions are cards with headings, so screen reader users can jump between people.', award: 'Most innovative' }],
  ['Poster Path', '#1e7a6e', 'Plan a route through the poster sessions by topic.',
    'Orders the poster boards you care about into one walking route.',
    'Pick the topics you care about and Poster Path orders the boards so you never double back across the hall. Mark a poster as seen or skip it and the route redraws.',
    ['Everyone', 'Students'],
    { country: 'Japan', size: 4, licence: 'MIT', libs: ['Vue', 'D3'], data: [phone('Chosen topics and route')], shots: 5,
      a11y: 'A list view without the map is the default with a screen reader. Large-text mode and a high-contrast floor plan.' }],
  ['Quiet Room', '#7d5a00', 'Find calm spaces and see how busy each one is.',
    'A map of quiet spaces with a rough guide to how full each one is.',
    'Quiet Room lists the calm spaces in the venue and shows how busy each one is, based on anonymous check-ins from other attendees.',
    ['Access needs', 'Everyone'],
    { country: null, size: 1, licence: 'BSD-3-Clause', libs: ['React'], data: [team('Room check-ins', 'Sent to the team’s server without your name')],
      a11y: 'Busy levels are shown as words as well as colour.' }],
  ['Caption Live', '#a5275c', 'Live captions for sessions, on your own screen.',
    'Shows the session’s live captions on your phone, with adjustable text size.',
    'Caption Live shows the live captions for the session you are in on your own phone, so you can sit anywhere and set the text size you need.',
    ['Access needs', 'First-timers'],
    { country: 'Brazil', size: 1, licence: 'MIT', libs: [], data: [], ai: 'Uses the browser’s built-in speech recognition when a session has no human captioner.',
      a11y: 'Text size up to 300%. High-contrast and dyslexia-friendly display options. Captions can be paused and scrolled back.' }],
  ['Lunch Table', '#2d6a4f', 'Join a lunch table on a topic you choose.',
    'Sign up for a themed lunch table and meet a few people over food.',
    'Each day Lunch Table opens a handful of themed tables. Pick one, see who else is going and find the table by its number on the floor plan.',
    ['First-timers', 'Everyone'],
    { country: 'Netherlands', size: 3, licence: 'MIT', libs: ['SvelteKit'], data: [team('Name and chosen table', 'Shown to others at your table, deleted after CHI')],
      a11y: 'Tables are listed with the topic first. Works with screen readers and voice control.' }],
  ['Talk Notes', '#3b5b92', 'Take notes linked to the talk you are in.',
    'A notebook that files each note under the session you were in when you wrote it.',
    'Open Talk Notes during a session and your note is filed under that talk automatically. Export everything as plain text at the end of the week.',
    ['Students', 'Everyone'],
    { country: 'United States', size: 2, licence: 'MPL-2.0', libs: ['Lit', 'Dexie'], data: [phone('Your notes')],
      a11y: 'Plain text editor that works with screen readers and dictation.' }],
  ['Sign Assist', '#8e3b46', 'Book a sign language interpreter for a session.',
    'See which sessions have interpreters and request one for a session you plan to attend.',
    'Sign Assist lists sessions that already have interpreters and lets you request one for any other session. You get a message when the request is confirmed.',
    ['Access needs'],
    { country: 'Ireland', size: 2, licence: 'MIT', libs: ['React'], data: [team('Requests and contact email', 'Sent to the team’s server and the access chairs')],
      a11y: 'Designed with Deaf attendees. Every video has captions and a written version.' }],
  ['Coffee Queue', '#6f4e37', 'See which coffee point has the shortest queue.',
    'A live guide to queue lengths at each coffee point in the venue.',
    'Attendees tap to report the queue at a coffee point. Coffee Queue shows the latest reports so you can pick the shortest one between sessions.',
    ['Everyone'],
    { country: 'Spain', size: 3, licence: 'MIT', libs: ['Alpine.js'], data: [team('Queue reports', 'Sent to the team’s server without your name')],
      a11y: 'Queue lengths shown as words and numbers, not colour alone.' }],
  ['Slide Mirror', '#24577a', 'Follow the speaker’s slides on your phone.',
    'Shows the current slide of a talk on your phone, zoomed and readable from the back row.',
    'When a speaker shares their slides, Slide Mirror shows the current slide on your phone. Zoom in, or go back to a slide you missed.',
    ['Access needs', 'Everyone'],
    { country: 'France', size: 2, licence: 'Apache-2.0', libs: ['PDF.js'], data: [],
      a11y: 'Slides can be zoomed to 400%. Alt text from the speaker is read out when provided.' }],
  ['Paper Pals', '#5b3f8c', 'Find a buddy to explore the programme with.',
    'Pairs first-time attendees with someone who has been to CHI before.',
    'Tell Paper Pals your research area and you are paired with someone who has been to CHI before. Meet at the welcome reception or message through the app.',
    ['First-timers', 'Students'],
    { country: 'India', size: 3, licence: 'MIT', libs: ['Vue'], data: [team('Name, research area and messages', 'Sent to the team’s server, deleted after CHI')],
      a11y: 'Works with screen readers. Messages support large text.' }],
  ['Rest Stop', '#2f6f73', 'Find seats, water and quiet corners nearby.',
    'A map of places to sit down, refill water and take a break.',
    'Rest Stop marks seating, water fountains, prayer rooms and quiet corners. Filter by what you need and it lists the nearest first.',
    ['Access needs', 'Everyone'],
    { country: 'New Zealand', size: 1, licence: 'MIT', libs: ['Leaflet'], data: [phone('Saved places')],
      a11y: 'Every place is in a text list as well as on the map. Distances are given in steps and metres.' }],
  ['Q&A Queue', '#7a3e00', 'Ask a question in a session without the microphone.',
    'Send questions to the session chair from your phone and vote on others.',
    'Q&A Queue lets you send a question to the session chair and vote for questions you want answered. The chair sees the most popular first.',
    ['Everyone', 'Access needs'],
    { country: 'Singapore', size: 2, licence: 'AGPL-3.0-only', libs: ['Socket.IO'], data: [team('Questions and votes', 'Sent to the team’s server without your name')],
      a11y: 'Lets people who cannot or prefer not to use the microphone take part.' }],
  ['Badge Swap', '#455a64', 'Swap contact details by tapping phones.',
    'Exchange contact details with someone you meet, without business cards.',
    'Show your code and the other person scans it to save your details. You choose which details to share each time.',
    ['Everyone'],
    { stores: ['Google Play'], country: 'Sweden', size: 2, licence: 'MIT', libs: [], data: [phone('Contacts you collect')],
      a11y: 'Details can also be shared by a short code read aloud.' }],
  ['Student Hub', '#00695c', 'Events, socials and help for student volunteers.',
    'One place for student volunteer shifts, socials and who to ask for help.',
    'Student Hub shows your volunteer shifts, the student socials and the people to contact if something goes wrong.',
    ['Students'],
    { country: 'South Korea', size: 4, licence: 'MIT', libs: ['React', 'Workbox'], data: [phone('Your shifts')],
      a11y: 'Works offline and with large system text.' }],
  ['Room Temp', '#5d4037', 'Tell the organisers a room is too hot or cold.',
    'Report room comfort to the venue team in one tap.',
    'Room Temp lets you tell the venue team that a room is too hot, too cold or too loud. They see reports by room and can act during the session.',
    ['Everyone'],
    { country: 'Italy', size: 2, licence: 'MIT', libs: [], data: [team('Comfort reports', 'Sent to the team’s server and the venue team without your name')], fail: ['data-matches'],
      a11y: 'Three large buttons and a confirmation message read by screen readers.' }],
  ['Plain Programme', '#37474f', 'The programme in plain language.',
    'Plain-language summaries of each session, so you can decide quickly what to attend.',
    'Plain Programme adds a two-sentence plain-language summary to each session, written to help people new to a topic decide whether to go.',
    ['First-timers', 'Access needs'],
    { country: 'Kenya', size: 3, licence: 'CC0-1.0', libs: [], data: [], ai: 'Summaries were drafted with an LLM before CHI and checked by the team. Nothing is generated while you use the app.',
      a11y: 'Short sentences and common words. Works with screen readers and text-to-speech.' }],
  ['Walk & Talk', '#33691e', 'Join a walking meeting around the venue.',
    'Organises small walking groups between sessions, with step-free routes.',
    'Walk & Talk posts short walks between sessions. Join one, meet at the starting point and talk on the move. Every route has a step-free version.',
    ['Everyone'],
    { stores: ['App Store', 'Google Play'], country: 'Portugal', size: 2, licence: 'MIT', libs: ['Leaflet'], data: [team('Name and chosen walk', 'Shown to others on the same walk')],
      a11y: 'Step-free routes and a slow-pace option on every walk.' }],
  ['Demo Finder', '#283593', 'Find interactive demos by topic and time.',
    'A guide to the interactivity demos, sorted by topic and when they are staffed.',
    'Demo Finder lists the interactive demos with photos and the times their authors are there, so you can plan your visit.',
    ['Everyone', 'Students'],
    { country: 'Switzerland', size: 3, licence: 'MIT', libs: ['Astro'], data: [], shots: 4,
      a11y: 'Photos have descriptions. Works with screen readers.' }],
  ['Jet Lag Coach', '#4a148c', 'Adjust your sleep to Pittsburgh time.',
    'A day-by-day plan for light, sleep and caffeine to get over jet lag.',
    'Tell Jet Lag Coach where you are flying from and it suggests when to seek light, sleep and have coffee in the days around CHI.',
    ['Everyone'],
    { stores: ['App Store'], country: 'China', size: 1, licence: 'MIT', libs: [], data: [phone('Home city and travel dates')],
      a11y: 'Plain list of times. Notifications can be turned off.' }],
  ['Inclusive Map', '#00838f', 'An accessible map of the venue.',
    'A venue map with lifts, accessible toilets, ramps and seating marked.',
    'Inclusive Map marks lifts, accessible toilets, ramps, seating and step-free entrances, and reports lifts that are out of service.',
    ['Access needs'],
    { country: 'Mexico', size: 3, licence: 'MIT', libs: ['MapLibre'], data: [team('Problem reports', 'Sent to the team’s server and the venue team without your name')],
      a11y: 'Every map feature is also in a searchable text list. High-contrast map style.' }],
  ['Recap', '#ad1457', 'A daily summary of the sessions you attended.',
    'Gathers the talks you went to each day into a short list you can share or save.',
    'Recap builds a list of the talks you attended each day from your schedule, with links to the papers, ready to save or share with your lab.',
    ['Students', 'Everyone'],
    { country: 'Finland', size: 2, licence: 'MIT', libs: ['Preact'], data: [phone('Attended sessions')], poster: false,
      a11y: 'Plain text output that works with any screen reader.' }]
];

const apps = list.map(([name, color, tagline, summary, body, audience, x], i) => ({
  id: `DX-${931 + i}`,
  name, color, letter: name[0], tagline,
  summary,
  description: `${MADE_UP}\n\n${body}`,
  audience,
  team: { name: `Demo Team ${String(i + 1).padStart(2, '0')}`, country: x.country, members: members(x.size) },
  repo: { url: `https://example.com/git/demo-team-${String(i + 1).padStart(2, '0')}/${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`, licence: x.licence, libraries: x.libs },
  accessibility: x.a11y,
  ai: x.ai ?? NO_AI,
  data: x.data,
  // Native-only apps get the code checks only (no online check).
  checks: x.stores && !x.web ? codeChecks(x.fail ?? []) : passAll(x.fail ?? []),
  ...(x.stores ? { stores: x.stores, web: !!x.web } : {}),
  shots: x.shots ?? 3,
  poster: x.poster ?? true,
  mp4: x.mp4 ?? false,
  award: x.award ?? null
}));

writeDataset(root, apps, {
  word: 'Made-up',
  generatedAt: '2027-04-21T10:00:00+01:00',
  awardsAt: '2027-05-13T18:30:00-04:00',
  lastRun: '2027-04-20',
  // No live checks yet: every app shows as available.
  status: { generatedAt: null, apps: {} }
});
console.log(`Wrote ${apps.length} demo entries to ${root}`);
