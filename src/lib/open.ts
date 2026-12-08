// Store links for an experience. Shared by the pages (at build time) and
// showcase.ts (in the browser), so keep it free of imports.
//
// A web app has a url and opens in the browser. A native app has url: null and
// one or two store links; an app can also have both. The links themselves
// appear only on the experience's own page, never in lists or winner cards.

export type Store = 'App Store' | 'Google Play';
export interface StoreLink { store: Store; url: string }
export interface Openable { id: string; url: string | null; stores?: StoreLink[] }

export const STORE_ORDER: Store[] = ['App Store', 'Google Play'];
export const STORE_PLATFORM: Record<Store, string> = { 'App Store': 'iPhone', 'Google Play': 'Android' };

export function storesOf(app: Openable): StoreLink[] {
  return [...(app.stores ?? [])].sort((a, b) => STORE_ORDER.indexOf(a.store) - STORE_ORDER.indexOf(b.store));
}

/** "iPhone", "Android" or "iPhone and Android". */
export function platformsLabel(app: Openable): string {
  return storesOf(app).map((s) => STORE_PLATFORM[s.store]).join(' and ');
}

/** The store that matches this phone, from the browser's user agent. */
export function deviceStore(ua: string, touchPoints = 0): Store | null {
  if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && touchPoints > 1)) return 'App Store';
  if (/Android/.test(ua)) return 'Google Play';
  return null;
}
