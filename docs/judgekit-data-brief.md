Written for: Claude Desktop, as background for planning how accepted entries get shown to CHI participants.

Brief: what judgekit holds about each submission (CHI 2027 Digital Experience Competition)

Each entry is one record (ID DX-001…) built from the Microsoft Forms export, plus checks, an audit and judging results. It's grouped below by whether it could reasonably be shown to participants.

Descriptive content written by the team, fit to publish

App name
Tagline: up to 80 characters
One-line description: up to 150 characters
Full description: up to 500 words
App icon: a link to an image in the team's repo. The app also keeps its own copy, checked to be square and at least 512 px, served from judge.chidigitalexperience.org/icons/{id}.
Working app URL: checked to load without a login
Walkthrough video link: YouTube or Google Drive, up to 5 minutes, checked to play without signing in
Intended audience: a list split on ";", with free-text "other" values
Team name
Country or region of the team
Team members: free text, usually "Name - Affiliation" per line. Affiliation is sometimes missing and the format is inconsistent, so it needs cleaning before display.
Public git repository URL, pinned to the commit at the deadline, and the declared open-source licence
Accessibility features: the team's own description
AI / LLM components: the team's own description
Third-party libraries, APIs, models and AI tools
Personal data the app collects: the team's statement
"Anything else": free text, often saying what works and what is mocked
Derived by the app; useful for chairs, not intended as public copy

AI audit summary: covers how the app works ("working in this prototype" versus "simulated for now"), data flows, planned post-prototype changes, the programme-data source and how it stays up to date, and how it handles paper PDFs
Check results: app loads, icon, video, licence, security scanners and live-app check
Hurdle decisions for open source, security and data protection
Judging outcome

Outcome: accept or decline, set by chairs
Award shortlist: any of Best user experience, Most innovative, Best for inclusion and accessibility
Scores and review comments: five criterion scores, a weighted total, comments for the team and confidential comments. These are private. Only comments for the team and the decision go back to teams, through a feedback CSV.
Never publish

Lead contact name and email
The conflict-of-interest declaration and its details
Form timestamps
IP and data-protection confirmations
Anything from the reviews except what is already sent back to teams
Constraints and gaps that matter for advertising

Responses are anonymous. There is no submitter account, only the lead contact email.
Nothing in the original form gives consent to publicity or showcasing. That consent is planned for the accepted-stage form on the public site's Accepted Teams page, which is not live yet. That form also collects a production URL linked to the live programme feed, an updated walkthrough video, a one-page summary, a signed consent form and showcase participation. For participant-facing material those are the better sources, because accepted teams will update their apps.
Teams were notified at the end of January 2027. The app sends no email; chairs send it themselves.
There are no screenshots. The only images are the icon and the video.
Team member names and affiliations are unstructured.
The app can export decisions and feedback as CSV, but there is no public data feed of accepted entries yet. Building one would be new work.
This came from the spec and the app code (docs/spec.md, the scores page and the public site's accepted-teams page), not from the submission data itself. I haven't published it as a page; I can if you want one to share.