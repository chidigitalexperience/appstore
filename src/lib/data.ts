// Build-time access to the validated showcase data, plus the small rules
// that turn it into page copy. Shared by every page.

// @ts-ignore: plain ES module
import { loadData } from '../../scripts/data.mjs';
import type { StoreLink } from './open';

export type Where = 'phone' | 'team' | 'third-party';
export type CheckId = 'no-login' | 'online' | 'open-source' | 'security-scan' | 'data-matches';
/** The checks the site shows. no-login may still arrive from judgekit, but some
 *  experiences validly open on a login screen, so the site ignores it. */
export type ShownCheckId = Exclude<CheckId, 'no-login'>;
export type Award = 'Best user experience' | 'Most innovative' | 'Best for inclusion and accessibility';

export interface App {
  id: string;
  name: string;
  tagline: string;
  summary: string;
  description: string;
  icon: string;
  /** Web app address; null for a native app, which has store links instead. */
  url: string | null;
  stores?: StoreLink[];
  video: { url: string; poster: string | null; mp4: string | null; captions: string | null };
  screenshots: { src: string; alt: string }[];
  audience: string[];
  team: {
    name: string;
    country: string | null;
    members: { name: string; affiliation: string | null; profileUrl: string | null }[];
  };
  repo: { url: string; licence: string; libraries: string[] };
  accessibility: string;
  ai: string;
  data: { item: string; handling: string; where: Where }[];
  checks: { lastRun: string; items: { id: CheckId; passed: boolean }[] };
  award: Award | null;
}

export interface AppsFile {
  schemaVersion: 1;
  edition: 'chi2027';
  revision: number;
  generatedAt: string;
  awardsAnnounced: boolean;
  apps: App[];
}

export interface StatusFile {
  generatedAt: string | null;
  apps: Record<string, { online: boolean | null; listed: boolean }>;
}

const loaded = loadData() as { data: AppsFile; status: StatusFile; isSample: boolean };

/**
 * Status for the apps in this data only. judgekit's feed covers every
 * accepted entry, and an entry without showcase consent must not appear at
 * /data/status.json, even as an ID.
 */
const knownIds = new Set(loaded.data.apps.map((a) => a.id));
export const status: StatusFile = {
  ...loaded.status,
  apps: Object.fromEntries(Object.entries(loaded.status.apps).filter(([id]) => knownIds.has(id))),
};
export const isSample = loaded.isSample;

/**
 * False when status.json says the chairs have taken the app down (or it
 * changed without approval). An app missing from status.json is listed.
 */
export const isListed = (app: Pick<App, 'id'>) => status.apps[app.id]?.listed !== false;

const byName = (a: App, b: App) => a.name.localeCompare(b.name, 'en');

/** The data as published at /data/apps.json: apps that are taken down are left out. */
export const data: AppsFile = { ...loaded.data, apps: loaded.data.apps.filter(isListed) };

/** Listed apps in name order, so the list is stable between builds. */
export const apps: App[] = [...data.apps].sort(byName);

/** Apps that are taken down. Each keeps a short "not available" page at its address. */
export const unlistedApps: App[] = loaded.data.apps.filter((a) => !isListed(a)).sort(byName);

export const slug = (app: Pick<App, 'id'>) => app.id.toLowerCase();
export const appPath = (app: Pick<App, 'id'>) => `/apps/${slug(app)}/`;
export const media = (path: string) => `/media/${path}`;

/** Paragraphs of a plain-text description: a blank line starts a new one. */
export const paragraphs = (text: string) =>
  text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);

/** True when nothing the app collects leaves the phone (including collecting nothing). */
export const dataStaysOnPhone = (app: App) => app.data.every((d) => d.where === 'phone');

/** The "Your data" cell in the info strip. Derived from data[].where. */
export function dataSummary(app: App): { value: string; detail: string } {
  if (app.data.length === 0) return { value: 'None', detail: 'Nothing collected' };
  if (dataStaysOnPhone(app)) return { value: 'On phone', detail: 'Nothing sent' };
  if (app.data.some((d) => d.where === 'third-party')) return { value: 'Shared', detail: 'Some sent to other services' };
  return { value: 'Sent', detail: 'Some sent to the team' };
}

/** Every audience label in use, in a fixed order where known, then alphabetical. */
export function audiences(list: App[] = apps): string[] {
  const preferred = ['Everyone', 'First-timers', 'Students', 'Access needs'];
  const used = new Set(list.flatMap((a) => a.audience));
  return [
    ...preferred.filter((p) => used.has(p)),
    ...[...used].filter((u) => !preferred.includes(u)).sort((a, b) => a.localeCompare(b, 'en')),
  ];
}

export const audienceKey = (label: string) =>
  label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** Short label for a profile link, from its address. */
export function profileLabel(url: string): string {
  const host = new URL(url).hostname.replace(/^www\./, '');
  if (host.endsWith('linkedin.com')) return 'LinkedIn';
  if (host === 'orcid.org') return 'ORCID';
  if (host === 'scholar.google.com') return 'Google Scholar';
  if (host === 'github.com') return 'GitHub';
  return 'Website';
}

/** Where the walkthrough video opens, for the link's description. */
export function videoHost(url: string): string {
  const host = new URL(url).hostname.replace(/^www\./, '');
  if (host.endsWith('youtube.com') || host === 'youtu.be') return 'YouTube';
  if (host.endsWith('drive.google.com')) return 'Google Drive';
  if (host.endsWith('vimeo.com')) return 'Vimeo';
  return host;
}

export function formatDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  return `${d} ${months[m - 1]} ${y}`;
}
