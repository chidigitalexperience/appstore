// Progressive enhancement only. Every page is complete without this file.
// It adds three things:
//   1. Home: audience filters (the filter bar is hidden without JavaScript).
//   2. Polls /data/version.json, as the programme feed does. When the revision
//      moves, it applies the fields that change during CHI (production URLs
//      and awards) to the open page.
//   3. Polls /data/status.json and swaps "Open" for "Unavailable" while the
//      live-app check says an app is down. A status file older than 2 hours
//      is ignored for that, so a stale result never stays on screen. An app
//      the chairs have taken down (listed: false) is removed from lists and
//      marked unavailable on its page, however old the file is.

import { deviceStore, storesOf, type Store, type StoreLink } from '../lib/open';

type Award = string | null;
interface LiveApp {
  id: string;
  name: string;
  url: string | null;
  stores?: StoreLink[];
  icon: string;
  team: { name: string };
  award: Award;
}
interface AppsFile { revision: number; awardsAnnounced: boolean; apps: LiveApp[] }
interface StatusFile { generatedAt: string | null; apps: Record<string, { online: boolean | null; listed: boolean }> }

const VERSION_EVERY_MS = 2 * 60 * 1000;
const STATUS_EVERY_MS = 5 * 60 * 1000;
const STATUS_MAX_AGE_MS = 2 * 60 * 60 * 1000;
const AWARD_ORDER = ['Best user experience', 'Most innovative', 'Best for inclusion and accessibility'];
const AWARD_SHORT: Record<string, string> = {
  'Best user experience': 'User experience',
  'Most innovative': 'Innovation',
  'Best for inclusion and accessibility': 'Inclusion and accessibility',
};

const body = document.body;
const page = body.dataset.page;
let revision = Number(body.dataset.revision);

const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector<T>(sel);
const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) =>
  Array.from(root.querySelectorAll<T>(sel));

// The hosting caches files for 10 minutes; a unique query string avoids that.
async function getJson<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${path}?t=${Date.now()}`, { cache: 'no-store' });
    return res.ok ? ((await res.json()) as T) : null;
  } catch {
    return null;
  }
}

// ------------------------------------------------------------------ filters

let currentFilter = 'all';

function matches(row: HTMLElement, filter: string): boolean {
  if (row.dataset.unlisted) return false;
  if (filter === 'all') return true;
  if (filter === 'phone') return row.dataset.phone === '1';
  if (filter === 'award') return row.dataset.award === '1';
  if (filter.startsWith('aud:')) return (row.dataset.audience ?? '').split(' ').includes(filter.slice(4));
  return true;
}

function applyFilter(filter: string, announce = true) {
  const select = $<HTMLSelectElement>('[data-filter-select]');
  if (!select || ![...select.options].some((o) => o.value === filter)) filter = 'all';
  currentFilter = filter;
  if (select) select.value = filter;

  const rows = $$('[data-app-list] > li');
  let shown = 0;
  for (const row of rows) {
    const ok = matches(row, filter);
    row.hidden = !ok;
    if (ok) shown++;
  }
  // With a filter on, the list is the answer: hide the shelves and winners.
  for (const s of $$('[data-shelf]')) s.hidden = filter !== 'all';
  $('[data-checked]')?.classList.toggle('is-compact', filter !== 'all');
  const winners = $('[data-winners]');
  if (winners) winners.hidden = filter !== 'all' || !$('[data-winner-list] > li:not([hidden])');

  const count = $('[data-count]');
  if (count && announce) count.textContent = `${shown} ${shown === 1 ? 'experience' : 'experiences'}`;
  const empty = $('[data-empty]');
  if (empty) empty.hidden = shown > 0;

  const url = new URL(location.href);
  if (filter === 'all') url.searchParams.delete('for');
  else url.searchParams.set('for', filter.replace(/^aud:/, ''));
  history.replaceState(null, '', url);
}

function filterFromUrl(): string {
  const f = new URLSearchParams(location.search).get('for');
  if (!f) return 'all';
  return f === 'phone' || f === 'award' ? f : `aud:${f}`;
}

/** The "Award winners" choice exists only once winners are announced. */
function setAwardOption(on: boolean) {
  const select = $<HTMLSelectElement>('[data-filter-select]');
  if (!select) return;
  const option = [...select.options].find((o) => o.value === 'award');
  if (on && !option) select.add(new Option('Award winners', 'award'));
  if (!on && option) option.remove();
}

function setUpFilters() {
  const select = $<HTMLSelectElement>('[data-filter-select]');
  if (!select) return;
  select.addEventListener('change', () => {
    // A filter hides the shelves and winners above the list. Keep the menu
    // where it was on screen, so the page does not jump under the reader.
    const before = select.getBoundingClientRect().top;
    applyFilter(select.value);
    window.scrollBy(0, select.getBoundingClientRect().top - before);
  });
  for (const a of $$<HTMLAnchorElement>('[data-see-all]')) {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      applyFilter(a.dataset.seeAll!);
      const all = $('#all');
      all?.scrollIntoView();
      all?.focus({ preventScroll: true });
    });
  }
  const initial = filterFromUrl();
  if (initial !== 'all') applyFilter(initial);
}

// ------------------------------------------------------------- live updates

function buildWinnerCard(app: LiveApp): HTMLElement | null {
  const tpl = $<HTMLTemplateElement>('#winner-template');
  const card = tpl?.content.firstElementChild?.cloneNode(true) as HTMLElement | undefined;
  if (!tpl || !card) return null;
  const blurbs = JSON.parse(tpl.dataset.blurbs ?? '{}') as Record<string, string>;
  const path = `/apps/${app.id.toLowerCase()}/`;
  card.dataset.app = app.id;
  const set = (slot: string, text: string) => {
    const el = $(`[data-slot="${slot}"]`, card);
    if (el) el.textContent = text;
  };
  set('award', app.award!);
  set('blurb', blurbs[app.award!] ?? '');
  set('name', app.name);
  set('team', app.team.name);
  $<HTMLAnchorElement>('.winner-link', card)!.href = path;
  const icon = $<HTMLImageElement>('img.icon', card);
  if (icon) icon.src = `/media/${app.icon}`;
  return card;
}

function applyData(file: AppsFile) {
  const byId = new Map(file.apps.map((a) => [a.id, a]));

  // Production URLs and store links may change during CHI. They appear only
  // on the experience's own page.
  for (const a of $$<HTMLAnchorElement>('a[data-open-for][data-open="web"]')) {
    const app = byId.get(a.dataset.openFor!);
    if (app?.url && a.getAttribute('href') !== app.url) a.href = app.url;
  }
  for (const a of $$<HTMLAnchorElement>('a[data-store-for]')) {
    const app = byId.get(a.dataset.storeFor!);
    const link = app && storesOf(app).find((s) => s.store === a.dataset.open);
    if (link && a.getAttribute('href') !== link.url) a.href = link.url;
  }

  const winners = file.awardsAnnounced
    ? AWARD_ORDER.flatMap((award) => file.apps.filter((a) => a.award === award))
    : [];

  if (page === 'home') {
    for (const row of $$('[data-app-list] > li')) {
      const app = byId.get(row.dataset.app!);
      if (app?.award && file.awardsAnnounced) row.dataset.award = '1';
      else delete row.dataset.award;
    }
    const list = $('[data-winner-list]');
    const shownIds = $$('[data-winner-list] > li').map((li) => li.dataset.app).join(',');
    if (list && shownIds !== winners.map((w) => w.id).join(',')) {
      list.replaceChildren(...winners.map(buildWinnerCard).filter((c): c is HTMLElement => !!c));
      refreshCarousel();
    }
    setAwardOption(winners.length > 0);
    applyFilter(currentFilter, true);
  }

  if (page === 'app') {
    const app = byId.get(body.dataset.appId!);
    const cell = $('[data-award-cell]');
    const name = $('[data-award-name]');
    if (cell && name) {
      const award = file.awardsAnnounced && app?.award ? app.award : null;
      name.textContent = award ? AWARD_SHORT[award] ?? award : '';
      cell.hidden = !award;
    }
  }
}

async function checkVersion() {
  const v = await getJson<{ revision: number; revision_url: string }>('/data/version.json');
  if (!v || v.revision === revision) return;
  // Fetch the immutable revision file from this site, whatever host it names.
  const path = new URL(v.revision_url, location.href).pathname;
  try {
    const res = await fetch(path);
    if (!res.ok) return;
    const file = (await res.json()) as AppsFile;
    applyData(file);
    revision = file.revision;
  } catch {
    /* try again next time */
  }
}

/** webDown: the web app failed the online check. takenDown: the chairs took
 *  the experience down. Store links keep working while the web app is down. */
function setDown(id: string, webDown: boolean, takenDown: boolean) {
  for (const a of $$<HTMLElement>(`[data-open-for="${id}"]`)) a.hidden = takenDown || (webDown && a.dataset.open === 'web');
  for (const a of $$<HTMLElement>(`[data-store-for="${id}"]`)) a.hidden = takenDown;
  const webLink = $(`[data-open-for="${id}"][data-open="web"]`);
  for (const s of $$<HTMLElement>(`[data-down-for="${id}"]`)) {
    s.hidden = !(takenDown || (webDown && webLink));
    // On an app page with store links, a web outage is not the whole story.
    const webOnly = $('[data-down-web]', s);
    const all = $('[data-down-all]', s);
    if (webOnly && all) {
      webOnly.hidden = takenDown;
      all.hidden = !takenDown;
    }
  }
}

async function checkStatus() {
  const s = await getJson<StatusFile>('/data/status.json');
  // Fresh means at most 2 hours old, and not dated in the future (allowing for clock drift).
  const age = s?.generatedAt ? Date.now() - Date.parse(s.generatedAt) : NaN;
  const fresh = age > -10 * 60 * 1000 && age < STATUS_MAX_AGE_MS;
  const unlisted = (id: string) => s?.apps[id]?.listed === false;
  const ids = new Set([
    ...$$('[data-open-for]').map((a) => a.dataset.openFor!),
    ...$$('[data-store-for]').map((a) => a.dataset.storeFor!),
  ]);
  for (const id of ids) setDown(id, fresh && s!.apps[id]?.online === false, unlisted(id));

  if (page === 'home' && s) {
    // Rows, shelf items and winner cards of apps taken down since this page loaded.
    for (const el of $$('[data-app]')) {
      const off = unlisted(el.dataset.app!);
      if (off) el.dataset.unlisted = '1';
      else delete el.dataset.unlisted;
      if (!el.closest('[data-app-list]')) el.hidden = off;
    }
    refreshCarousel();
    applyFilter(currentFilter, true);
  }
}

// ----------------------------------------------------------------- carousel

/** Rebuilds the dots after the slides change (awards arrive, a take-down). */
let refreshCarousel = () => {};

/** Dots under the winners carousel: one per slide, showing the current one. */
function setUpCarousel() {
  const track = $<HTMLElement>('[data-winner-list]');
  const dots = $<HTMLElement>('[data-carousel-dots]');
  if (!track || !dots) return;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const slides = () => $$<HTMLElement>(':scope > li:not([hidden])', track);
  const current = () => Math.round(track.scrollLeft / Math.max(track.clientWidth, 1));

  const render = () => {
    const list = slides();
    dots.hidden = list.length < 2;
    if (dots.childElementCount !== list.length) {
      dots.replaceChildren(
        ...list.map((li, i) => {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'carousel-dot';
          const award = $('[data-slot="award"]', li)?.textContent ?? '';
          b.setAttribute('aria-label', `${award}, ${i + 1} of ${list.length}`);
          b.addEventListener('click', () =>
            track.scrollTo({ left: i * track.clientWidth, behavior: reduceMotion.matches ? 'auto' : 'smooth' }),
          );
          return b;
        }),
      );
    }
    const at = current();
    Array.from(dots.children).forEach((b, i) => b.setAttribute('aria-current', String(i === at)));
  };

  let queued = false;
  track.addEventListener(
    'scroll',
    () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        render();
      });
    },
    { passive: true },
  );
  addEventListener('resize', render);
  refreshCarousel = () => {
    dots.replaceChildren();
    render();
  };
  render();
}

// ------------------------------------------------------------------- stores

const device: Store | null = deviceStore(navigator.userAgent, navigator.maxTouchPoints);

/** On an experience's page, put this phone's store button first. */
function preferDeviceStore() {
  if (!device) return;
  for (const group of $$('.open-links')) {
    const mine = $<HTMLAnchorElement>(`a[data-store-for][data-open="${device}"]`, group);
    if (!mine) continue;
    // The web link, if any, stays first and primary; this phone's store
    // comes next. Without one, this phone's store becomes the primary.
    const web = $<HTMLAnchorElement>('a[data-open="web"]', group);
    if (web) web.after(mine);
    else group.prepend(mine);
    if (!web) {
      for (const a of $$<HTMLAnchorElement>('a[data-store-for]', group)) {
        a.classList.toggle('btn-primary', a === mine);
        a.classList.toggle('btn-outline', a !== mine);
      }
    }
  }
}

// -------------------------------------------------------------------- start

preferDeviceStore();

function every(ms: number, fn: () => void) {
  fn();
  setInterval(() => {
    if (document.visibilityState === 'visible') fn();
  }, ms);
}

if (page === 'home') {
  setUpFilters();
  setUpCarousel();
}
if (page === 'home' || page === 'app') {
  every(VERSION_EVERY_MS, checkVersion);
  every(STATUS_EVERY_MS, checkStatus);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      checkVersion();
      checkStatus();
    }
  });
}
