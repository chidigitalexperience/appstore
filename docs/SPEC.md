# CHI 2027 App Showcase — Spec

Exported from the chairs' plan doc on 4 December 2026. The plan doc is the source of truth; if this file and the doc disagree, ask.

## What it is

A static showcase of accepted apps at **apps.chidigitalexperience.org**, hosted as its own GitHub Pages site on that subdomain. The programme JSON stays on the main domain. It has a browsable list of apps, one page per app, and nothing server-side.

The site is designed only for phones, because attendees open apps on the device they will use them on. On a larger screen it does not switch to a desktop layout: the same phone layout sits in a centred column of phone width and aspect, with a plain background either side. It is also fast on conference Wi-Fi, and usable without JavaScript: pages are rendered at build time, and JavaScript only adds filtering.

It meets WCAG 2.2 AA. The same audience will judge the inclusion and accessibility award.

The built site uses the same CHI 2027 branding as the submission site at chidigitalexperience.org: its logo, colours and typefaces. The black and gold in the design mockup is a placeholder, not the final look.

## Data source

The site is built from two sources merged at build time, not straight from judgekit.

1. **Judgekit export of accepted entries.** New work: a script or admin button that writes `apps.json`. It includes only entries with outcome = accept, and only the team-written fields from the publish list below.
2. **Accepted-stage form.** The better source for anything teams will update: production URL, updated video, one-page summary, showcase participation and consent.

An entry is included only if it is accepted **and** has signed consent. Anything else is left out entirely, with no placeholder.

The output is a versioned `apps.json`, using the same `version.json` polling pattern as the programme feed. This lets the site pick up changes during the conference without a rebuild.

**Licensing.** The programme data is CC BY-NC-SA, but team descriptions, icons and videos belong to the teams. The consent form grants a display licence for the showcase. It does not rely on the programme licence.

## Field mapping

The showcase publishes only team-written content. Anything judgekit derives, and anything from judging, stays private.

| Field | Source | Showcase |
| --- | --- | --- |
| App name, tagline, one-line and full description | Judgekit (updatable in accepted-stage form) | Publish |
| Icon | Judgekit checked copy, copied into the site at build | Publish |
| Production URL (web apps) or App Store / Google Play links (native apps) | Accepted-stage form | Publish |
| Walkthrough video | Accepted-stage form (fallback: judgekit) | Publish, as poster + link |
| Screenshots | Accepted-stage form (new) | Publish |
| Intended audience | Judgekit, normalised list | Publish, used for filters |
| Team name, country or region | Judgekit | Publish (country as minor metadata) |
| Team members | Accepted-stage form (structured, new) | Publish, only if opted in |
| Repo URL, licence, third-party libraries | Judgekit | Publish |
| Accessibility features, AI/LLM components | Judgekit | Publish |
| Personal data collected | Judgekit | Publish, as a privacy label |
| Award shortlist | Judgekit | Never; winners added after the live announcement |
| AI audit summary, check results, hurdle decisions | Judgekit | Never (see exception below) |
| Scores, review comments | Judgekit | Never |
| Lead contact, conflict-of-interest, timestamps, IP and data-protection confirmations | Judgekit | Never |

**Exception: a "Checked by CHI 2027" panel.** Each app page shows a pass list built from the automated checks: online now, open source, security scan, and data use matching the team's statement. Native apps get the three code checks only (open source, security scan, data use): the online check tests a web address, and store review is too slow for the live monitoring during CHI. Only the pass/fail result and a one-line plain-language explanation are published, never scanner output or the audit text.

- The checks ran on the prototype commit. They must re-run on the accepted-stage repo and production URL before publishing.
- "Data use matches" comes from the data-protection hurdle. Its wording must not claim more than the audit checked.
- The panel shows the date the checks last ran, links to a "How we check apps" page, and says the checks are not a guarantee.
- Teams are told in the accepted-stage form that check results will be shown.

## Accepted-stage form fields (being added)

- **Team members:** structured rows (name, affiliation, and an optional profile link such as LinkedIn, ORCID or a personal site), with a "show my name publicly" choice for each person. Profile links are shown on the app page.
- **Screenshots:** 3–5 phone-sized images, with alt text required for each.
- **Icon:** whether teams can update it is still open.
- **Video:** a poster frame, plus an optional short MP4 we can host. Drive embeds are unreliable, and both YouTube and Drive are blocked in China.
- **Display licence:** showcase display rights in the consent form.

Icons are always copied into the static site at build time, so the showcase does not depend on judge.chidigitalexperience.org.

Accepted teams are expected to complete their implementation before CHI, so the site does not show "working vs simulated" status.

## Pages

**Home.** An app-store layout: the award winners as a hero at the top, then shelves and a full list of apps. There is no search, because attendees will not know what to look for. Filters cover intended audience, award (after the announcement) and attributes the form supports, such as "no personal data collected". Winner cards, shelves and list rows link only to each experience's own page: direct links to an experience (its web address or store listings) appear only on that page.

**App page.** Each app gets its own page with:

- Icon, name, team, tagline and full description.
- A prominent "Open" button to the production URL, or for a native app one button per store, with the phone's own store first.
- An info strip: award (if any), install platforms for a native app, and a short data summary. No login information: some experiences validly open on a login screen.
- Screenshots, and a video poster with a link to the video.
- "Checked by CHI 2027": a compact row ("All 5 checks passed") that expands to the pass list.
- Accessibility features.
- A "data this app collects" panel, laid out like an app-store privacy label.
- AI use.
- Team: members (where opted in) with optional profile links; team country as minor metadata.
- Repo, licence and libraries.
- No QR code: people open the page on the device they will use the app on.

**About.** Explains the competition, and hosts "How we check apps".

**Printed table cards** (not part of the site): one A6 card per team for the in-venue showcase, with a QR code to the app page and the site address.

## Live status

During the conference, the existing live-app check runs every 30 minutes as a GitHub Action. It writes the results to `status.json`. An app page then shows "currently unavailable" instead of sending people to a dead link, and the chairs know which teams to contact.

## Optional: apps in the programme feed

Publishing `apps.json` under /data/ would let entrant apps link to each other and to the showcase. This is a small schema addition. It needs deciding before teams start integration work in April.

## Timeline

The site goes live publicly before CHI opens on 10 May 2027. Award badges are added during the conference.

1. **End of January 2027:** the accepted-stage form goes live with notifications, including the new fields.
2. **February–March:** build the site and the judgekit export, using dummy data based on a few anonymised records.
3. **After 26 March:** run the merge, chase missing consent or screenshots, and review every entry.
4. **April:** publish unlinked, ask teams to check their own pages, then publish publicly.
5. **During CHI (10–14 May):** status checks run, and winner badges are added after the live announcement.

## Open decisions (chairs)

- Award display: winners only, or the shortlist too after the announcement.
- Whether `apps.json` joins the programme feed.
- Who is on call for showcase updates during CHI.
