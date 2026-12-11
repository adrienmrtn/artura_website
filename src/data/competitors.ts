// Facts about each app come from its App Store or Google Play listing and its publisher's website,
// checked on CHECKED. No prices on purpose: they change by country and over time.

export const CHECKED = '2026-12-11';
export const CHECKED_LABEL = 'December 11, 2026';

export type App = {
  id: string;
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

const Y = (t: string) => ({ t, k: 'y' });

export const APPS: App[] = [
  {
    id: 'artura', name: 'Artura', us: true,
    best: 'Best to learn and remember (our app)',
    desc: 'Every day, one artwork becomes a five-minute lesson. You read it one short block at a time while the camera zooms into the details the text talks about, then a quiz checks what you understood. Daily review cards bring the works back, and four games train your eye.',
    pros: 'A complete method: read, look, remember. Plain language for beginners, no ads, and progress stays on your device.',
    cons: 'One free lesson a day; the rest needs Artura Pro. A curated catalog of 560 works, not an encyclopedia.',
    free: 'Yes: one full lesson a day, no ads',
    platforms: 'iPhone, Android',
    row: { daily: 'Yes', lessons: 'Yes, with zoomed details', games: 'Yes, quiz and 4 games', review: 'Yes, every day', museums: 'No', free: 'One lesson a day, no ads' },
  },
  {
    id: 'dailyart', name: 'DailyArt',
    best: 'Best for a morning art ritual',
    desc: 'One artwork a day with a short story about it, plus a database of more than 4,000 masterpieces and 1,200 artist biographies to browse.',
    pros: 'A very large catalog. Texts written by art historians.',
    cons: 'Ads in the free version. You read, but nothing helps you remember.',
    free: 'Yes, with ads',
    platforms: 'iPhone, Android',
    row: { daily: 'Yes', lessons: 'No, short texts', games: 'No', review: 'No', museums: 'No', free: 'Yes, with ads' },
  },
  {
    id: 'google-arts-culture', name: 'Google Arts & Culture',
    best: 'Best to explore for free',
    desc: 'Collections from more than 2,000 institutions in 80 countries, virtual tours, illustrated stories and playful tools such as Art Selfie.',
    pros: 'Free and enormous. Fun tools to dig into museum collections.',
    cons: 'No learning path and no review. Easy to get lost when you are starting out.',
    free: 'Entirely free',
    platforms: 'iPhone, Android, web',
    row: { daily: 'No', lessons: 'Partly, stories', games: 'Yes', review: 'No', museums: 'Yes, virtual tours', free: 'Entirely free' },
  },
  {
    id: 'artly', name: 'Artly',
    best: 'Best to test yourself',
    desc: 'A level-based quiz: guess the artist behind famous works, then study the main movements from the Renaissance to Modernism.',
    pros: 'A direct, motivating game format.',
    cons: 'Little historical context, according to several user reviews.',
    free: 'Yes, subscription for more',
    platforms: 'iPhone',
    row: { daily: 'No', lessons: 'Partly, movements', games: 'Yes', review: 'No', museums: 'No', free: 'Yes, subscription for more' },
  },
  {
    id: 'smartify', name: 'Smartify',
    best: 'Best during a museum visit',
    desc: 'Scan an artwork to identify it and listen to audio guides from hundreds of museums and heritage sites.',
    pros: 'Very useful on site. Free for visitors.',
    cons: 'Built for visits, not for daily learning. Some guides are paid.',
    free: 'Yes, some guides paid',
    platforms: 'iPhone, Android',
    row: { daily: 'No', lessons: 'Partly, audio guides', games: 'No', review: 'No', museums: 'Yes, on site', free: 'Yes, some guides paid' },
  },
  {
    id: 'paintly', name: 'Paintly',
    best: 'Best for two minutes a day',
    desc: 'One painting a day to discover in about two minutes, with recommendations and a streak system.',
    pros: 'Very short and easy to keep up.',
    cons: 'Ads in the free version. Few tools to help you remember.',
    free: 'Yes, with ads',
    platforms: 'iPhone',
    row: { daily: 'Yes', lessons: 'No', games: 'No', review: 'No', museums: 'No', free: 'Yes, with ads' },
  },
  {
    id: 'artips', name: 'Artips',
    best: 'Best for art stories by email',
    desc: 'A free email newsletter, started in France, that tells the story of one artwork through a short anecdote, several times a week. Each story is checked by specialists before it is sent.',
    pros: 'Free, well written, nothing to install.',
    cons: 'Email only: no exercises and no progress tracking.',
    free: 'Entirely free',
    platforms: 'Email',
    row: { daily: 'Partly, by email', lessons: 'No', games: 'No', review: 'No', museums: 'No', free: 'Entirely free' },
  },
  {
    id: 'smarthistory', name: 'Smarthistory',
    best: 'Best for in-depth study',
    desc: 'Thousands of videos and essays by art historians, free and ad-free, also available through Khan Academy.',
    pros: 'The most in-depth option, and free.',
    cons: 'A course format, longer than a five-minute break, and no daily habit built in.',
    free: 'Entirely free, no ads',
    platforms: 'Web, Khan Academy',
    row: { daily: 'No', lessons: 'Yes, videos and essays', games: 'No', review: 'No', museums: 'No', free: 'Entirely free, no ads' },
  },
];

/** Cells that count as a clear "yes" are shown in bold. */
export const strong = (v: string) => /^Yes|^Entirely|^One lesson/.test(v);
export const weak = (v: string) => /^No/.test(v);

export const BRIEF = [
  { need: 'Learn step by step and remember', app: 'Artura' },
  { need: 'One artwork and a short text each day', app: 'DailyArt' },
  { need: 'Explore the world’s museums for free', app: 'Google Arts & Culture' },
  { need: 'Test yourself with a quiz', app: 'Artly' },
  { need: 'During a museum visit', app: 'Smartify' },
  { need: 'Art stories by email', app: 'Artips' },
  { need: 'An in-depth course for free', app: 'Smarthistory' },
];

export const PROFILES = [
  { need: 'You are starting from zero and want to remember what you read.', pick: 'Artura', why: 'A short lesson, a quiz, then daily review: it is the only app on this list that covers the whole path.' },
  { need: 'You just want a beautiful image and a story every morning.', pick: 'DailyArt or Paintly', why: 'A daily habit with no effort. DailyArt for the size of its catalog, Paintly for brevity.' },
  { need: 'You want to explore the world’s museums without paying.', pick: 'Google Arts & Culture', why: 'Thousands of institutions, virtual tours and games, all free.' },
  { need: 'You are visiting a museum this weekend.', pick: 'Smartify', why: 'Scan the works in front of you and listen to their audio guide.' },
  { need: 'You are preparing for an art history exam.', pick: 'Smarthistory, then Artura', why: 'In-depth lessons on Smarthistory, and Artura to review the key works a little every day.' },
  { need: 'You would rather read your inbox than install another app.', pick: 'Artips', why: 'A well-told anecdote by email, with nothing to install.' },
];

export const CRITERIA = [
  { n: '01', name: 'Format', desc: 'Reading, playing, listening or visiting.' },
  { n: '02', name: 'Daily effort', desc: 'How much time it asks of you each day.' },
  { n: '03', name: 'Memory', desc: 'Quizzes, review and anything that helps you remember.' },
  { n: '04', name: 'Free version', desc: 'What you get without paying, and whether there are ads.' },
  { n: '05', name: 'Platforms', desc: 'Phone, web or email.' },
];
