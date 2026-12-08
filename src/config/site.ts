// Site wording that is not in the data: check titles and explanations,
// award descriptions and home-page shelves.

import type { Award, ShownCheckId } from '../lib/data';

export const SITE_NAME = 'CHI 2027 Experiences';
export const MAIN_SITE = 'https://chidigitalexperience.org/';
export const CHI_SITE = 'https://chi2027.acm.org/';
export const CONTACT = 'app@chi2027.acm.org';

/**
 * "Checked by CHI 2027" wording, keyed by check id. `passed` and `failed` are
 * the one-line explanations shown on app pages. Keep them to what the checks
 * actually test: they must not claim more than the audit did.
 */
export const CHECKS: Record<ShownCheckId, { title: string; passed: string; failed: string; how: string }> = {
  online: {
    title: 'Online',
    passed: 'The experience loaded when the checks ran.',
    failed: 'The experience did not load when the checks ran.',
    how: 'We load the experience\u2019s address in a browser and check that it responds. During CHI we also check every 30 minutes, and an experience\u2019s page says so if it is unavailable.',
  },
  'open-source': {
    title: 'Open source',
    passed: 'The code is in a public repository with an open-source licence.',
    failed: 'We could not confirm a public repository with an open-source licence.',
    how: 'We check that the code is in a public repository and use a licence-detection tool to confirm it has an open-source licence.',
  },
  'security-scan': {
    title: 'Security scan',
    passed: 'Automated scanners checked the code and its libraries, and we reviewed what they found.',
    failed: 'The security scan raised problems that were not resolved when the checks ran.',
    how: 'We run automated scanners that look for passwords or keys left in the code, libraries with known security problems, and risky code patterns. A chair reviews the results. Scanners only find known kinds of problem; they cannot show that an experience is secure.',
  },
  'data-matches': {
    title: 'Data use matches the team\u2019s statement',
    passed: 'We reviewed the code and found nothing that contradicts what the team says about data.',
    failed: 'We found data use in the code that the team\u2019s statement does not cover.',
    how: 'We review the code against the team\u2019s statement of the data it collects and where it goes, and a chair decides whether they match. This covers the code we were shown, not how the team runs its servers.',
  },
};

export const CHECK_ORDER: ShownCheckId[] = ['online', 'open-source', 'security-scan', 'data-matches'];

export const AWARDS: Record<Award, { short: string; blurb: string }> = {
  'Best user experience': {
    short: 'User experience',
    blurb: 'The experience that was clearest and most pleasant to use.',
  },
  'Most innovative': {
    short: 'Innovation',
    blurb: 'The experience with the freshest idea for the conference.',
  },
  'Best for inclusion and accessibility': {
    short: 'Inclusion and accessibility',
    blurb: 'The experience that did most to include everyone at CHI.',
  },
};

export const AWARD_ORDER: Award[] = ['Best user experience', 'Most innovative', 'Best for inclusion and accessibility'];

/** Horizontal shelves on the home page. Shown only when at least 2 apps match. */
export const SHELVES: { title: string; audience: string }[] = [
  { title: 'New to CHI', audience: 'First-timers' },
  { title: 'For access needs', audience: 'Access needs' },
];

/** Label of the home filter for apps whose data never leaves the phone. */
export const PHONE_ONLY_FILTER = 'Data stays on phone';

/**
 * The yellow "Test version" banner on builds made from fixtures/ or demo/.
 * Off while reviewing the design. Turn it back on before a test build goes
 * anywhere people might see it. Test builds stay noindex either way.
 */
export const SHOW_SAMPLE_BANNER = false;
