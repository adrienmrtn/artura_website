// Text for /llms.txt and /llms-full.txt, built from the same data as the pages.
import { SITE, APP, FEATURED } from '../config';
import { artworks, movements, inMovement, getArtwork, formatYear, artistsOf, byLine, keyTakeaway, summary } from './catalog';
import { MOVEMENT_INTROS } from '../data/movements';
import { HOME_FAQ } from '../data/faq';
import { APPS, PROFILES, CHECKED } from '../data/competitors';
import { TRANSLATED, lp } from '../i18n';

const strip = (s: string) => s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&');

export function keyFacts() {
  return [
    `- App name: ${SITE.appName} (short name: ${SITE.name})`,
    `- Publisher: ${SITE.publisher}`,
    `- What it does: one artwork a day, explained in a guided lesson of about five minutes, with zoomed details, an end-of-lesson quiz, daily review cards and games`,
    `- Platforms: iPhone (${APP.ios}) and Android (${APP.android})`,
    `- Free version: free download with one full lesson a day and no ads`,
    `- Artura Pro (optional subscription, free trial for new subscribers): every lesson, the end-of-lesson quiz and all games with no daily limit`,
    `- Catalog: ${artworks.length} artworks by ${artistsOf(artworks).length} artists in ${movements.length} movements, from ancient Egypt to the 1920s avant-garde`,
    `- Games: ${APP.games.map((g) => g.name).join(', ')}`,
    `- Widget: "Artwork of the day" for the iPhone Home Screen and Lock Screen`,
    `- Languages: app interface in ${APP.uiLanguages} languages; lessons written in English, ${APP.translatedLessons} of them also translated into ${APP.uiLanguages - 1} other languages`,
    `- Images: public domain or openly licensed, from Wikimedia Commons, credited on each artwork page`,
    `- Privacy: progress is stored on the device; no ads`,
    `- Facts last checked: ${SITE.updated}`,
  ];
}

export function llmsTxt(site: URL) {
  const u = (p: string) => new URL(p, site).toString();
  const featured = FEATURED.map((s) => getArtwork(s)!);
  const bigMovements = [...movements].sort((a, b) => inMovement(b.id).length - inMovement(a.id).length).slice(0, 10);
  const lines = [
    `# ${SITE.name}`,
    '',
    `> ${SITE.name} is an iPhone and Android app that teaches art history one masterpiece a day, with five-minute guided lessons, zoomed details, quizzes and review.`,
    '',
    `${SITE.name} is published by ${SITE.publisher}. This website explains the ${artworks.length} artworks and ${movements.length} art movements of the app's catalog, and compares apps for learning art history. Facts were last checked on ${SITE.updated}. A longer version of this file is at ${u('/llms-full.txt')}.`,
    '',
    '## Main pages',
    '',
    `- [Artura home](${u('/')}): What the Artura app is, how a five-minute lesson works, its quiz, review cards, games and widget, and answers to common questions.`,
    `- [The 8 best apps to learn art history in 2026](${u('/best-art-history-apps/')}): Comparison of Artura, DailyArt, Google Arts & Culture, Artly, Smartify, Paintly, Artips and Smarthistory, with a table and advice by goal.`,
    `- [Artura vs DailyArt](${u('/artura-vs-dailyart/')}): Head-to-head comparison of two one-artwork-a-day apps on time, catalog size, learning tools, ads and free versions.`,
    `- [All 560 artworks](${u('/artworks/')}): Index of every artwork in the Artura catalog, grouped by movement, each linking to its explained lesson page.`,
    `- [Art movements](${u('/movements/')}): Plain-English introductions to 29 art movements, from the ancient world to abstraction and Dada, with their key works.`,
    `- [About Artura](${u('/about/')}): Who makes the app, how lessons are written, where the images come from, how apps are compared and how to report a mistake.`,
    '',
    '## Featured artworks',
    '',
    ...featured.map((a) => `- [${a.title} ${byLine(a)} (${formatYear(a.year)})](${u(`/artworks/${a.slug}/`)}): ${a.teaser} The page covers its story, key details and a short quiz.`),
    '',
    '## Largest art movements in the catalog',
    '',
    ...bigMovements.map((m) => `- [${m.name} (${m.period})](${u(`/movements/${m.slug}/`)}): ${MOVEMENT_INTROS[m.id][0]}`),
    '',
    '## Key facts',
    '',
    ...keyFacts(),
    '',
    '## Other languages',
    '',
    `The home page, the two lists (artworks, movements), the two comparisons and the About page exist in ${TRANSLATED.length} other languages, at the same paths under a language prefix. The pages of each artwork and each movement are in English only.`,
    '',
    ...TRANSLATED.map((l) => `- [${l.name}](${u(lp(l.code, '/'))})`),
    '',
    '## Contact',
    '',
    `- Email: ${SITE.email}`,
    `- Website: ${u('/')}`,
    `- Download link (opens the right store for the phone): ${APP.link}`,
    ...(APP.googlePlay ? [`- Google Play: ${APP.googlePlay}`] : []),
    ...(APP.appStore ? [`- App Store: ${APP.appStore}`] : []),
    '',
  ];
  return lines.join('\n');
}

export function llmsFullTxt(site: URL) {
  const u = (p: string) => new URL(p, site).toString();
  const out: string[] = [
    `# ${SITE.name}: full reference`,
    '',
    `> ${SITE.description}`,
    '',
    `This file gathers the facts and content of ${u('/')} in plain text. Facts were last checked on ${SITE.updated}.`,
    '',
    '## Key facts',
    '',
    ...keyFacts(),
    '',
    '## How an Artura lesson works',
    '',
    'Each day, Artura picks one artwork and turns its story into a lesson of about five minutes, read one short block at a time on the phone. When the text talks about a detail, such as a star, a reflection or a hidden symbol, the camera zooms into the painting to show it. Some blocks draw lines over the work to explain its composition. "Did you know?" cards add surprising facts, and a key takeaway sums up what is worth remembering. The lesson ends with a quiz of four to six questions, each with an explanation.',
    '',
    `After the lesson, Review brings back cards from the lessons already read, ${APP.dailyReviewCards} a day, and free practice is available on any group of works. Four games train the eye on the whole catalog: ${APP.games.map((g) => `${g.name} (${g.text.replace(/\.$/, '').toLowerCase()})`).join(', ')}. An "Artwork of the day" widget shows the daily work on the iPhone Home Screen and Lock Screen.`,
    '',
    '## Frequently asked questions',
    '',
    ...HOME_FAQ.flatMap((x) => [`### ${x.q}`, '', strip(x.a), '']),
    '## Apps to learn art history compared',
    '',
    `Source: ${u('/best-art-history-apps/')}. Facts from each app's store listing and publisher website, checked on ${CHECKED}. Artura is published by the authors of this site.`,
    '',
    ...APPS.flatMap((a) => [
      `### ${a.name}`, '',
      `${a.best}. ${a.desc}`, '',
      `- Pros: ${a.pros}`, `- Cons: ${a.cons}`, `- Free version: ${a.free}`, `- Platforms: ${a.platforms}`,
      `- One artwork a day: ${a.row.daily}. Guided lessons: ${a.row.lessons}. Quiz or games: ${a.row.games}. Review: ${a.row.review}. Museum visits: ${a.row.museums}.`, '',
    ]),
    '### Which app to choose',
    '',
    ...PROFILES.map((p) => `- ${p.need} Pick: ${p.pick}. ${p.why}`),
    '',
    '## Art movements and their artworks',
    '',
  ];
  for (const m of movements) {
    const list = inMovement(m.id);
    out.push(`### ${m.name} (${m.period})`, '', MOVEMENT_INTROS[m.id].join(' '), '', `Page: ${u(`/movements/${m.slug}/`)}`, '');
    for (const a of list) out.push(`- ${a.title}, ${a.artist}, ${formatYear(a.year)}, ${a.museum}: ${u(`/artworks/${a.slug}/`)}`);
    out.push('');
  }
  out.push('## Sample lesson summaries', '');
  for (const s of FEATURED) {
    const a = getArtwork(s)!;
    out.push(`### ${a.title}`, '', `${summary(a)} ${a.teaser}`, '');
    const k = keyTakeaway(a);
    if (k) out.push(`Key takeaway: ${k}`, '');
    out.push(`Lesson: ${u(`/artworks/${a.slug}/`)}`, '');
  }
  out.push('## Contact', '', `- Email: ${SITE.email}`, `- Publisher: ${SITE.publisher}`, '');
  return out.join('\n');
}
