// Texts of the translated pages. English lives in ./en/*.json and is the source; every other language has
// the same files in ./<code>/. A key missing from a language falls back to English, so a page never breaks.
import common from './en/common.json';
import home from './en/home.json';
import about from './en/about.json';
import artworksPage from './en/artworks.json';
import movementsPage from './en/movements.json';
import compare from './en/compare.json';
import versus from './en/versus.json';
import { LOCALES, DEFAULT_LANG, type Locale } from './locales';

const en = { ...common, ...home, ...about, ...artworksPage, ...movementsPage, ...compare, ...versus };
export type Dict = typeof en;

const files = import.meta.glob<{ default: Record<string, unknown> }>(['./*/*.json', '!./en/*.json'], { eager: true });

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/** English filled in wherever the translation has no text, lists included. */
function merge(base: unknown, over: unknown): unknown {
  if (Array.isArray(base)) return base.map((b, i) => merge(b, Array.isArray(over) ? over[i] : undefined));
  if (isObj(base)) return Object.fromEntries(Object.keys(base).map((k) => [k, merge(base[k], isObj(over) ? over[k] : undefined)]));
  return typeof over === 'string' && over.trim() ? over : base;
}

const dicts = new Map<string, Dict>([[DEFAULT_LANG, en]]);
for (const l of LOCALES) {
  if (l.code === DEFAULT_LANG) continue;
  let over: Record<string, unknown> = {};
  for (const [path, mod] of Object.entries(files)) if (path.startsWith(`./${l.code}/`)) over = { ...over, ...mod.default };
  dicts.set(l.code, merge(en, over) as Dict);
}

export { LOCALES, DEFAULT_LANG };
export const TRANSLATED = LOCALES.filter((l) => l.code !== DEFAULT_LANG);
export const getLocale = (lang: string): Locale => LOCALES.find((l) => l.code === lang) ?? LOCALES[0];
export const getDict = (lang: string): Dict => dicts.get(lang) ?? en;

/** Replace {name} marks in a text. */
export const fill = (s: string, vars: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));

/** Path of a translated page in a language: /about/ in English, /fr/about/ in French. */
export const lp = (lang: string, path: string) => (lang === DEFAULT_LANG ? path : `/${lang}${path}`);

/** A date as the language writes it: "December 11, 2026", "11 décembre 2026". */
export function longDate(lang: string, iso: string) {
  const tag = getLocale(lang).tag;
  return new Intl.DateTimeFormat(tag === 'ar' ? 'ar-u-nu-latn' : tag === 'en' ? 'en-US' : tag, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(iso + 'T00:00:00Z'));
}

/** A catalog year in a language: "1889", "2600 BC". */
export function yearIn(lang: string, y: string) {
  const n = Number(y);
  if (!Number.isFinite(n) || y.trim() === '') return y;
  const t = getDict(lang).year;
  if (n < 0) return fill(t.bc, { n: -n });
  if (n < 1000) return fill(t.ad, { n });
  return String(n);
}

/** Static paths of a page under /[lang]/. */
export const langPaths = () => TRANSLATED.map((l) => ({ params: { lang: l.code } }));

const strip = (s: string) => s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&');
export const plain = strip;
