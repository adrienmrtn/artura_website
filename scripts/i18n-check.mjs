// Checks the translations in src/i18n/<language>/ against the English source in src/i18n/en/.
//   node scripts/i18n-check.mjs          every language
//   node scripts/i18n-check.mjs fr de    only these
// Errors (exit code 1): a missing file or text, a {mark} or an HTML tag that differs from English.
// Warnings: a title or description too long for search results, a text left in English.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'src', 'i18n');
const files = fs.readdirSync(path.join(dir, 'en')).filter((f) => f.endsWith('.json'));
const all = fs.readdirSync(dir).filter((d) => d !== 'en' && fs.statSync(path.join(dir, d)).isDirectory());
const langs = process.argv.length > 2 ? process.argv.slice(2) : all;

const marks = (s) => (s.match(/\{\w+\}/g) ?? []).sort().join(' ');
const tags = (s) => (s.match(/<[^>]+>/g) ?? []).sort().join(' ');
const amps = (s) => (s.match(/&amp;/g) ?? []).length;
// Width as a search result shows it: a Chinese, Japanese or Korean character takes the room of two letters.
const width = (s) => [...s].reduce((n, c) => n + (/[\u1100-\u11ff\u2e80-\u9fff\uac00-\ud7af\uff00-\uffef]/.test(c) ? 2 : 1), 0);
const SAME_OK = /^(Artura|DailyArt|App|Android|iPhone|FAQ|Artura vs DailyArt|iPhone, Android.*|Web, Khan Academy|Email|E-mail|Mona Lisa|Ukiyo-e|Dada.*|Format|Palette|Vincent van Gogh.*)$/;

let failed = false;
for (const lang of langs) {
  const errors = [];
  const warnings = [];
  const walk = (en, tr, key) => {
    if (typeof en === 'string') {
      if (typeof tr !== 'string' || !tr.trim()) return errors.push(`${key}: missing text`);
      if (marks(en) !== marks(tr)) errors.push(`${key}: marks differ, expected "${marks(en)}", found "${marks(tr)}"`);
      if (tags(en) !== tags(tr)) errors.push(`${key}: HTML tags differ, expected ${tags(en)}`);
      if (amps(en) !== amps(tr)) errors.push(`${key}: keep "&amp;" as in English`);
      if (/&(?!amp;)/.test(tr) && /<|&amp;/.test(en)) errors.push(`${key}: a bare "&" in a text shown as HTML, write "&amp;"`);
      const shown = tr.replace(/\{(artworks|movements)\}/g, '000');
      if (/\.title$/.test(key) && /^(home|about|artworks|movements|compare|versus)\.title$/.test(key) && width(shown) > 62) warnings.push(`${key}: ${width(shown)} wide, aim for 60 or less`);
      if (/^(home|about|artworks|movements|compare|versus)\.description$/.test(key) && width(shown) > 162) warnings.push(`${key}: ${width(shown)} wide, aim for 160 or less`);
      if (tr === en && en.length > 3 && !SAME_OK.test(en)) warnings.push(`${key}: same as English ("${en.slice(0, 40)}")`);
      return;
    }
    if (Array.isArray(en)) {
      if (!Array.isArray(tr) || tr.length !== en.length) return errors.push(`${key}: expected a list of ${en.length}`);
      return en.forEach((x, i) => walk(x, tr[i], `${key}[${i}]`));
    }
    if (typeof tr !== 'object' || tr === null || Array.isArray(tr)) return errors.push(`${key}: missing`);
    for (const k of Object.keys(en)) walk(en[k], tr[k], key ? `${key}.${k}` : k);
    for (const k of Object.keys(tr)) if (!(k in en)) errors.push(`${key ? key + '.' : ''}${k}: not in English, remove it`);
  };
  for (const f of files) {
    const p = path.join(dir, lang, f);
    if (!fs.existsSync(p)) { errors.push(`${f}: file missing`); continue; }
    let tr;
    try { tr = JSON.parse(fs.readFileSync(p, 'utf8')); } catch (e) { errors.push(`${f}: not valid JSON (${e.message})`); continue; }
    walk(JSON.parse(fs.readFileSync(path.join(dir, 'en', f), 'utf8')), tr, '');
  }
  console.log(`${lang}: ${errors.length ? 'FAILED' : 'ok'}, ${errors.length} error(s), ${warnings.length} warning(s)`);
  errors.forEach((e) => console.log(`  error    ${e}`));
  warnings.forEach((w) => console.log(`  warning  ${w}`));
  if (errors.length) failed = true;
}
process.exit(failed ? 1 : 0);
