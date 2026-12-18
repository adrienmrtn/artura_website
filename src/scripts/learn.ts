// The web lessons for Artura Pro members (src/pages/learn.astro): who is this browser, is Artura Pro active,
// then the library by movement and the lesson player of the app (src/scripts/lesson.ts).

import { type AccountConfig, type WebUser, mountEmailAuth, platform, proStatus, providers, renderGoogle, prepareApple, savedUser, saveUser, signInWithApple } from './account';
import { type LessonData, playLesson } from './lesson';

type Index = {
  movements: { id: string; name: string; period: string }[];
  lessons: { slug: string; title: string; artist: string; year: string; movement: string; thumb: string }[];
};

const config: AccountConfig = JSON.parse(document.body.dataset.config || '{}');
const $ = <T extends HTMLElement = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector<T>(sel);
const $$ = <T extends HTMLElement = HTMLElement>(sel: string, root: ParentNode = document) => [...root.querySelectorAll<T>(sel)];
// ?preview opens the library without an account, off the production domain only (to check the page).
const preview = new URLSearchParams(location.search).has('preview') && !config.liveHosts.includes(location.hostname);
const DONE_KEY = 'artura.web.done';

let index: Index | null = null;
let done: string[] = [];
try { done = JSON.parse(localStorage.getItem(DONE_KEY) || '[]'); } catch { /* private mode */ }

function view(name: string) {
  $$('[data-view]').forEach((v) => (v.hidden = v.dataset.view !== name));
  window.scrollTo(0, 0);
}

// ---------- Who is this browser, and is Artura Pro active

/** The card that leads to the app: the store of this phone, or a QR code on a computer; the account to use. */
function fillAppGuide(user: WebUser | null) {
  const os = platform();
  $$<HTMLElement>('[data-store]').forEach((a) => { a.hidden = os !== 'desktop' && a.dataset.store !== os; });
  $('[data-app-qr]')!.hidden = os !== 'desktop';
  const name = user?.account === 'apple' ? 'Apple' : user?.account === 'google' ? 'Google' : '';
  const safe = (t: string) => t.replace(/[<>&"]/g, '');
  if (user?.account === 'email') {
    $('[data-app-step2]')!.innerHTML = `Open it, tap <b>I already have an account</b>, then <b>Sign in with email</b> (${safe(user.email || '')}) with your password.`;
    return;
  }
  $('[data-app-step2]')!.innerHTML = name
    ? `Open it and choose <b>Continue with ${name}</b>${user?.email ? ` (${user.email.replace(/[<>&"]/g, '')})` : ''}.`
    : 'Open the e-mail receipt <b>on your phone</b> and tap the link that unlocks the app.';
}

async function check(user: WebUser) {
  view('loading');
  try {
    const status = await proStatus(config, user.id);
    $('[data-menu]')!.hidden = false;
    const manage = $<HTMLAnchorElement>('[data-manage]')!;
    // The link manages a subscription bought on the web; one bought in the app is managed by the App Store or Google Play.
    if (status.manage && status.web) { manage.href = status.manage; manage.hidden = false; manage.target = '_blank'; }
    if (!status.pro) {
      if (!user.account) $('[data-nopro-text]')!.textContent = 'The purchase made in this browser is no longer active. Sign in with the account you use in the app, or subscribe again.';
      return view('nopro');
    }
    fillAppGuide(user);
    await openLibrary();
  } catch (e) {
    console.error(e);
    showSignIn('Your subscription could not be checked. Check your connection and try again.');
  }
}

let buttonsShown = false;
function showSignIn(message = '') {
  view('signin');
  const error = $('[data-error]')!;
  error.textContent = message;
  error.hidden = !message;
  if (buttonsShown) return;
  buttonsShown = true;
  const which = providers(config);
  const onUser = (u: WebUser) => { saveUser(u); void check(u); };
  const failed = (e: unknown) => { console.error(e); showSignIn('Sign-in did not work. Please try again.'); };
  const apple = $<HTMLButtonElement>('[data-apple]')!;
  apple.hidden = !which.apple;
  if (which.apple) prepareApple(config).catch((e) => console.error(e));
  apple.addEventListener('click', async () => {
    apple.disabled = true;
    try { const u = await signInWithApple(config); if (u) onUser(u); } catch (e) { failed(e); } finally { apple.disabled = false; }
  });
  mountEmailAuth($<HTMLFormElement>('[data-ea]')!, config, 'signin', onUser);
  const google = $('[data-google]')!;
  google.hidden = !which.google;
  if (which.google) renderGoogle(config, google, onUser, failed).catch((e) => { console.error(e); google.hidden = true; });
}

$$('[data-signout]').forEach((b) => b.addEventListener('click', () => {
  saveUser(null);
  $('[data-menu]')!.hidden = true;
  showSignIn();
}));

// ---------- Library

async function openLibrary() {
  index ??= await (await fetch('/learn/index.json')).json();
  const { movements, lessons } = index!;
  const box = $('[data-movements]')!;
  if (!box.childElementCount) {
    for (const m of movements) {
      const items = lessons.filter((l) => l.movement === m.id);
      if (!items.length) continue;
      const section = document.createElement('section');
      section.className = 'lr-movement';
      const h = document.createElement('h2');
      h.textContent = m.name;
      const p = document.createElement('p');
      p.className = 'lr-period';
      p.textContent = m.period;
      const grid = document.createElement('div');
      grid.className = 'lr-grid';
      for (const l of items) {
        const a = document.createElement('a');
        a.href = `#${l.slug}`;
        a.className = 'lr-card';
        a.dataset.slug = l.slug;
        a.dataset.search = `${l.title} ${l.artist} ${m.name}`.toLowerCase();
        const img = document.createElement('img');
        img.src = l.thumb; img.alt = ''; img.loading = 'lazy'; img.width = 160; img.height = 160;
        const t = document.createElement('b');
        t.textContent = l.title;
        const meta = document.createElement('span');
        meta.textContent = `${l.artist}, ${l.year}`;
        a.append(img, t, meta);
        grid.append(a);
      }
      section.append(h, p, grid);
      box.append(section);
    }
  }
  refreshLibrary();
  route();
}

function refreshLibrary() {
  if (!index) return;
  $$('.lr-card').forEach((c) => c.classList.toggle('done', done.includes(c.dataset.slug!)));
  const total = index.lessons.length;
  $('[data-progress-line]')!.textContent = `${done.length} of ${total} lessons done. One painting a day is plenty.`;
  const next = index.lessons.find((l) => !done.includes(l.slug)) ?? index.lessons[0];
  const today = $<HTMLAnchorElement>('[data-today]')!;
  today.href = `#${next.slug}`;
  $<HTMLImageElement>('[data-today-img]')!.src = next.thumb;
  $('[data-today-title]')!.textContent = next.title;
  $('[data-today-meta]')!.textContent = `${next.artist}, ${next.year}`;
}

$<HTMLInputElement>('[data-search]')!.addEventListener('input', (e) => {
  const q = (e.target as HTMLInputElement).value.trim().toLowerCase();
  $$('.lr-card').forEach((c) => (c.hidden = !!q && !c.dataset.search!.includes(q)));
  $$('.lr-movement').forEach((s) => (s.hidden = !$$('.lr-card', s).some((c) => !c.hidden)));
});

// ---------- One lesson (#<slug>)

async function openLesson(slug: string) {
  view('loading');
  try {
    const res = await fetch(`/learn/lessons/${encodeURIComponent(slug)}.json`);
    if (!res.ok) throw new Error(`Lesson ${slug}: ${res.status}`);
    const art: LessonData = await res.json();
    view('lesson');
    $('[data-credit]')!.textContent = art.credit ? `Image: ${art.credit}. ${art.museum ?? ''}` : art.museum ?? '';
    playLesson($('[data-lesson]')!, art, art.lesson, {
      quiz: true,
      finishLabel: 'Back to my lessons',
      onFinish: () => {
        if (!done.includes(slug)) done.push(slug);
        try { localStorage.setItem(DONE_KEY, JSON.stringify(done)); } catch { /* private mode */ }
        location.hash = '';
      },
    });
  } catch (e) {
    console.error(e);
    location.hash = '';
  }
}

function route() {
  const slug = decodeURIComponent(location.hash.slice(1));
  if (slug && index?.lessons.some((l) => l.slug === slug)) return void openLesson(slug);
  refreshLibrary();
  view('library');
}
window.addEventListener('hashchange', () => { if (index) route(); });
$('[data-back-library]')!.addEventListener('click', () => { location.hash = ''; });

// ---------- Start

const user = savedUser();
if (preview) { $('[data-menu]')!.hidden = false; fillAppGuide(user); void openLibrary(); }
else if (user) void check(user);
else showSignIn();
