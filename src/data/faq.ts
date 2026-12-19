import { APP } from '../config';
import { artworks, movements } from '../lib/catalog';
import { getDict, fill, lp } from '../i18n';

/** Questions of the home page, in a language. The texts are in src/i18n/<language>/home.json, under "faq". */
export function homeFaq(lang = 'en') {
  const t = getDict(lang);
  const vars = {
    ios: t.platform.ios,
    android: t.platform.android,
    artworks: artworks.length,
    movements: movements.length,
    uiLanguages: APP.uiLanguages,
    translatedLessons: APP.translatedLessons,
    otherLanguages: APP.uiLanguages - 1,
    versusUrl: lp(lang, '/artura-vs-dailyart/'),
  };
  return t.home.faq.map((x) => ({ q: x.q, a: fill(x.a, vars) }));
}

export const HOME_FAQ = homeFaq();
