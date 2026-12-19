// Facts about each app come from its App Store or Google Play listing and its publisher's website,
// checked on CHECKED. No prices on purpose: they change by country and over time.
// The texts are in src/i18n/en/compare.json (and its translations): update them there.
import texts from '../i18n/en/compare.json';

const en = texts.compare;

export const CHECKED = '2026-12-11';
export const CHECKED_LABEL = 'December 11, 2026';

export type AppId = keyof typeof en.apps;
export type App = {
  id: AppId;
  name: string;
  best: string;
  desc: string;
  pros: string;
  cons: string;
  free: string;
  platforms: string;
  us?: boolean;
  row: { daily: string; lessons: string; games: string; review: string; museums: string; free: string };
};

/** The apps, in the order of the ranking. */
const LIST: { id: AppId; name: string; us?: boolean }[] = [
  { id: 'artura', name: 'Artura', us: true },
  { id: 'dailyart', name: 'DailyArt' },
  { id: 'google-arts-culture', name: 'Google Arts & Culture' },
  { id: 'artly', name: 'Artly' },
  { id: 'smartify', name: 'Smartify' },
  { id: 'paintly', name: 'Paintly' },
  { id: 'artips', name: 'Artips' },
  { id: 'smarthistory', name: 'Smarthistory' },
];

export const APPS: App[] = LIST.map((a) => ({ ...a, ...en.apps[a.id] }));

/** Cells that count as a clear "yes" are shown in bold. Tested on the English text, whatever the language shown. */
export const strong = (v: string) => /^Yes|^Entirely|^One lesson/.test(v);
export const weak = (v: string) => /^No/.test(v);

/** App answering each need of "In short", in the order of "brief" in compare.json. */
export const BRIEF_APPS = ['Artura', 'DailyArt', 'Google Arts & Culture', 'Artly', 'Smartify', 'Artips', 'Smarthistory'];
export const BRIEF = BRIEF_APPS.map((app, i) => ({ need: en.brief[i], app }));

export const PROFILES = en.profiles;

export const CRITERIA = en.criteria.map((c, i) => ({ n: String(i + 1).padStart(2, '0'), ...c }));
