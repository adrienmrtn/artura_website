// Languages of the translated pages. `code` is the URL prefix (English has none), `tag` the BCP 47 tag
// used for lang, hreflang and dates, `og` the Open Graph locale, `name` the language in its own words.
export type Locale = { code: string; tag: string; og: string; name: string; dir?: 'rtl' };

export const DEFAULT_LANG = 'en';

export const LOCALES: Locale[] = [
  { code: 'en', tag: 'en', og: 'en_US', name: 'English' },
  { code: 'fr', tag: 'fr', og: 'fr_FR', name: 'Français' },
  { code: 'es', tag: 'es', og: 'es_ES', name: 'Español' },
  { code: 'de', tag: 'de', og: 'de_DE', name: 'Deutsch' },
  { code: 'it', tag: 'it', og: 'it_IT', name: 'Italiano' },
  { code: 'pt-br', tag: 'pt-BR', og: 'pt_BR', name: 'Português (Brasil)' },
  { code: 'pt-pt', tag: 'pt-PT', og: 'pt_PT', name: 'Português (Portugal)' },
  { code: 'nl', tag: 'nl', og: 'nl_NL', name: 'Nederlands' },
  { code: 'sv', tag: 'sv', og: 'sv_SE', name: 'Svenska' },
  { code: 'da', tag: 'da', og: 'da_DK', name: 'Dansk' },
  { code: 'no', tag: 'nb', og: 'nb_NO', name: 'Norsk' },
  { code: 'fi', tag: 'fi', og: 'fi_FI', name: 'Suomi' },
  { code: 'pl', tag: 'pl', og: 'pl_PL', name: 'Polski' },
  { code: 'cs', tag: 'cs', og: 'cs_CZ', name: 'Čeština' },
  { code: 'sk', tag: 'sk', og: 'sk_SK', name: 'Slovenčina' },
  { code: 'hu', tag: 'hu', og: 'hu_HU', name: 'Magyar' },
  { code: 'ro', tag: 'ro', og: 'ro_RO', name: 'Română' },
  { code: 'bg', tag: 'bg', og: 'bg_BG', name: 'Български' },
  { code: 'hr', tag: 'hr', og: 'hr_HR', name: 'Hrvatski' },
  { code: 'sl', tag: 'sl', og: 'sl_SI', name: 'Slovenščina' },
  { code: 'sr', tag: 'sr-Latn', og: 'sr_RS', name: 'Srpski' },
  { code: 'el', tag: 'el', og: 'el_GR', name: 'Ελληνικά' },
  { code: 'tr', tag: 'tr', og: 'tr_TR', name: 'Türkçe' },
  { code: 'ru', tag: 'ru', og: 'ru_RU', name: 'Русский' },
  { code: 'et', tag: 'et', og: 'et_EE', name: 'Eesti' },
  { code: 'lv', tag: 'lv', og: 'lv_LV', name: 'Latviešu' },
  { code: 'lt', tag: 'lt', og: 'lt_LT', name: 'Lietuvių' },
  { code: 'ar', tag: 'ar', og: 'ar_AR', name: 'العربية', dir: 'rtl' },
  { code: 'he', tag: 'he', og: 'he_IL', name: 'עברית', dir: 'rtl' },
  { code: 'ja', tag: 'ja', og: 'ja_JP', name: '日本語' },
  { code: 'ko', tag: 'ko', og: 'ko_KR', name: '한국어' },
];
