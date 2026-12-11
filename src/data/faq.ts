import { APP } from '../config';

export const HOME_FAQ = [
  { q: 'What is Artura?', a: 'Artura is an iPhone and Android app for learning art history in about five minutes a day. Each day it gives you one masterpiece and turns its story into a short guided lesson, followed by a quiz, review cards and games to help you remember it.' },
  { q: 'Is Artura free?', a: 'Yes. Artura is free to download and gives you one full lesson every day, with no ads. An optional Artura Pro subscription unlocks every lesson, the end-of-lesson quiz and all games with no daily limit. New subscribers can start with a free trial.' },
  { q: 'Do I need to know anything about art?', a: 'No. Lessons are written for curious beginners, in plain words. When a technical term matters, such as impasto or chiaroscuro, the lesson shows it to you on the painting itself.' },
  { q: 'How much time does it take each day?', a: 'About five minutes. A lesson is read one short block at a time in a few minutes, and a game lasts one or two minutes.' },
  { q: 'Which phones does Artura work on?', a: `iPhone with ${APP.ios}, including an "Artwork of the day" widget for the Home Screen and Lock Screen, and Android phones with ${APP.android}.` },
  { q: 'How many artworks are in Artura?', a: '560 artworks from 29 movements, from ancient Egypt to the abstract and Dada avant-gardes of the early 20th century. Each one has its own lesson, and every image is in the public domain or under an open license.' },
  { q: 'Which languages is Artura available in?', a: `The app itself is available in ${APP.uiLanguages} languages. Lessons are written in English, and ${APP.translatedLessons} of them are also translated into ${APP.uiLanguages - 1} other languages.` },
  { q: 'How is Artura different from DailyArt?', a: 'Both show you one artwork a day. DailyArt pairs it with a short text and a very large catalog. Artura turns it into a guided lesson that zooms into the details, then adds a quiz, daily review cards and four games to help you remember. <a class="u" href="/artura-vs-dailyart/">Read the full comparison</a>.' },
  { q: 'Where is my progress stored?', a: 'Your progress is stored on your device. Artura also shows no ads.' },
];
