// Build-time access to the validated showcase data, plus the small rules
// that turn it into page copy. Shared by every page.

// @ts-ignore: plain ES module
import { loadData } from '../../scripts/data.mjs';

export type Where = 'phone' | 'team' | 'third-party';
export type CheckId = 'no-login' | 'online' | 'open-source' | 'security-scan' | 'data-matches';
export type Award = 'Best user experience' | 'Most innovative' | 'Best for inclusion and accessibility';

export interface App {
  id: string;
  name: string;
  tagline: string;
  summary: string;
  description: string;
  icon: string;
  url: string;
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
  apps: Record<string, { online: boolean }>;
}

const loaded = loadData() as { data: AppsFile; status: StatusFile; isSample: boolean };

export const data = loaded.data;
export const status = loaded.status;
export const isSample = loaded.isSample;

/** Apps in name order, so the list is stable between builds. */
export const apps: App[] = [...data.apps].sort((a, b) => a.name.localeCompare(b.name, 'en'));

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
