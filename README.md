# CHI 2027 App Showcase

The static showcase of accepted Digital Experience Competition apps, at
**apps.chidigitalexperience.org**. Requirements: [docs/SPEC.md](docs/SPEC.md).
Build brief: [CLAUDE.md](CLAUDE.md).

## Run it

```sh
npm install
npm run dev                                 # sample fixtures, http://localhost:4321
APPS_FILE=apps-awards.json npm run dev      # the same, after the award announcement
npm run build && npm run check:dist         # static site in dist/, then check it
DATA_DIR=data npm run build                 # real data (what the deploy workflow does)
npm run check:data                          # validate data without building
```

Node 22.12 or later. `node scripts/make-fixtures.mjs` regenerates the fixtures
(needs `rsvg-convert` and `ffmpeg`).

## Data

| File | What it is |
| --- | --- |
| `schema/apps.schema.json` | Contract for `apps.json`. Every object is closed: a field not in the schema fails the build, so nothing private can be published by being added to the export. While `awardsAnnounced` is false, every `award` must be null. |
| `schema/status.schema.json` | Contract for `status.json`, the live-app check results. |
| `fixtures/` | 7 invented entries (DX-901 to DX-907, `example.com` addresses) and their media. Builds from fixtures show a "Sample data" banner and are `noindex`. |
| `data/` | Real data, not yet created and not committed (`.gitignore`): `apps.json`, `status.json`, `media/{icons,shots,posters,video}/`. Written by the judgekit export and merge. |

The build validates the data (schema, duplicate IDs, missing media, icon at
least 512 px and square) and copies `DATA_DIR/media` into the site, so the
showcase never loads from judge.chidigitalexperience.org. A hosted MP4
without WebVTT captions (`video.captions`) is an error. Warnings (fewer than 3
screenshots, no poster, missing checks) are printed but do not stop the
build.

Published by the site:

- `/data/apps.json`: the current data. Media paths are relative to `/media/`.
- `/data/version.json` and `/data/revisions/NNN.json`: the programme feed's
  polling pattern. `revision` in `apps.json` must go up by one on every publish.
- `/data/status.json`: live-app status.
- `/schema/*.json`: the two schemas.

These exist for the site's own scripts. They are not advertised, because
whether `apps.json` joins the programme feed is undecided, and only the
current revision file is kept.

### Rules built into the site

- **"Your data" summary and the "Data stays on phone" filter** come from
  `data[].where` (`phone`, `team`, `third-party`), a field added to the
  starting shape. No rows means "None, nothing collected". All rows `phone`
  means "On phone, nothing sent". Any `third-party` means "Shared"; otherwise
  "Sent". The filter matches apps whose rows are all `phone`, including apps
  that collect nothing.
- **Checks** wording lives in `src/config/site.ts`, keyed by check `id`, with a
  passed and a failed explanation each. A failed check is shown as "4 of 5
  checks passed" with the item marked "Not passed".
- **Login: None** appears only if the `no-login` check passed.
- **Team members:** the export includes only people who opted in; there is no
  opt-in flag in the data. With no members listed, the page says the team chose
  not to be listed.
- **Status:** a `status.json` older than 2 hours, or dated in the future, is
  ignored, so a stale "unavailable" never stays on screen.

## How the page behaves

Every page is complete HTML and works without JavaScript; the "Checked by
CHI 2027" panel is a `<details>` element. `src/scripts/showcase.ts` adds:

- the audience filters on the home page (`?for=first-timers` links to one);
- polling `version.json` every 2 minutes. On a new revision it updates "Open"
  links and awards on the open page; the home page builds the winners section
  from a `<template>`;
- polling `status.json` every 5 minutes, swapping "Open" for "Unavailable".

No cookies, storage, analytics, web fonts or third-party requests; brand
colours, system font stack and logo come from the main site (`../web`).
`npm run check:dist` enforces the no-third-party rule on the built output.

## Deploy

`.github/workflows/deploy.yml` builds from `data/` and publishes to GitHub
Pages on every push to `main`. It needs a step to fetch `data/`, to be added
with the export task. In Settings > Pages, set Source to GitHub Actions and
the custom domain to apps.chidigitalexperience.org (a custom Actions deploy
ignores `public/CNAME`), and point the `apps` DNS record at GitHub Pages.

## Not built yet

- The judgekit export that writes `data/apps.json` (separate task, in judgekit).
- Whatever writes `status.json` every 30 minutes during CHI and republishes it.
- Printed table cards.
