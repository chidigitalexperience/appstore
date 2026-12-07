# CHI 2027 App Showcase — build brief

Build the static "app store" site that showcases accepted entries of the CHI 2027 Digital Experience Competition at **apps.chidigitalexperience.org**.

## Read first

- `docs/SPEC.md` — what the site does, which fields are published, pages, timeline. This is the requirements document.
- `docs/judgekit-data-brief.md` — what judgekit (the judging app) holds about each submission, and what must never be published.
- `design-mockup/*.dc.html` — the agreed layout, as design-canvas mockups. Read them for structure, order and content only. They use a canvas runtime (`support.js`, `<x-dc>`, `<sc-for>`) that is not included, so do not try to run them or copy that markup. All app names, teams and text in them are samples. Their black-and-gold styling is a placeholder.

## What to build

1. **The site.** A static site generated at build time from `apps.json`, deployed to GitHub Pages with a custom subdomain (`CNAME` = `apps.chidigitalexperience.org`).
   - Pages: home, one page per app (stable URL from the entry ID, e.g. `/apps/dx-014/`), about (including "How we check apps").
   - Phone-only layout. On wider screens, show the same layout in a centred phone-width column with a plain background either side. No desktop layout.
   - Works without JavaScript. JavaScript only adds the audience filters, `version.json` polling and `status.json` updates.
   - WCAG 2.2 AA: real buttons and links, 44 px touch targets, 4.5:1 text contrast, alt text on every screenshot, visible focus, works with screen readers and large system text.
   - Self-host everything (fonts, icons, images). No third-party scripts, analytics or cookies.
2. **Branding.** Match the submission site at chidigitalexperience.org: its logo, colours and typefaces. Find them in that site's source; if you cannot, ask rather than invent them.
3. **The data contract.** Define `apps.json` and `status.json` with a JSON Schema, plus a fixture file of 6–8 obviously fake entries for development. A starting shape for one entry:

   ```json
   {
     "id": "DX-014",
     "name": "", "tagline": "", "summary": "", "description": "",
     "icon": "icons/dx-014.png",
     "url": "https://…",
     "video": { "url": "https://…", "poster": "posters/dx-014.jpg", "mp4": null },
     "screenshots": [{ "src": "shots/dx-014-1.png", "alt": "" }],
     "audience": ["Everyone", "First-timers"],
     "team": { "name": "", "country": "", "members": [{ "name": "", "affiliation": "", "profileUrl": null }] },
     "repo": { "url": "", "licence": "MIT", "libraries": [] },
     "accessibility": "", "ai": "",
     "data": [{ "item": "Saved routes", "handling": "On your phone only" }],
     "checks": { "lastRun": "2027-04-20", "items": [{ "id": "no-login", "passed": true }] },
     "award": null
   }
   ```

   `award` is null until the live announcement, then one of "Best user experience", "Most innovative", "Best for inclusion and accessibility". Check wording (titles and one-line explanations) lives in the site, keyed by check `id`, not in the data.
4. **The judgekit export** (separate task, in the judgekit repo, only when asked). It must build each entry from an explicit allowlist of fields, so nothing private can leak by default. It includes only entries that are accepted and have consent from the accepted-stage form.

## Rules

- Never publish anything on the spec's "Never" list: lead contact, conflict-of-interest details, timestamps, IP and data-protection confirmations, scores, review comments, AI audit text, scanner output, shortlists.
- Team members appear only if they opted in. Team country is minor metadata, not a headline.
- No search box and no QR codes on the site (QR codes are only on printed table cards).
- Do not show "working vs simulated" status. Accepted teams complete their apps before CHI.
- Award winners are shown only after the live announcement at CHI.
- Use plain, direct language in all site copy. Never call the competition a "side event".

## Out of scope for now

- The printed table cards (see `design-mockup/table-card.dc.html` for later).
- Adding `apps.json` to the programme feed — the chairs have not decided yet.

## Open questions to raise, not assume

- Whether teams can update their icon after acceptance.
- Who is on call for showcase updates during CHI.
