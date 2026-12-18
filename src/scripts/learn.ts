// The web lessons for Artura Pro members (src/pages/learn.astro): who is this browser, is Artura Pro active,
// then the library by movement and the lesson player of the app (src/scripts/lesson.ts).

import { type AccountConfig, type ProStatus, type WebUser, mountEmailAuth, platform, proStatus, providers, renderGoogle, prepareApple, savedUser, saveUser, signInWithApple } from './account';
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
  // The tabs of the header (a bar at the bottom on a phone): Lessons for the library and a lesson, Profile.
  document.body.dataset.screen = name;
  const tab = name === 'profile' ? 'profile' : 'library';
  $$('[data-tab]').forEach((t) => (t.dataset.tab === tab ? t.setAttribute('aria-current', 'page') : t.removeAttribute('aria-current')));
  window.scrollTo(0, 0);
}

let currentUser: WebUser | null = null;
let currentStatus: ProStatus | null = null;

// ---------- Who is this browser, and is Artura Pro active

/** The card that leads to the app: the store of this phone, or a QR code on a computer; the account to use. */
function fillAppGuide(user: WebUser | null) {
  const os = platform();
  $$<HTMLElement>('[data-store]').forEach((a) => { a.hidden = os !== 'desktop' && a.dataset.store !== os; });
  $('[data-app-qr]')!.hidden = os !== 'desktop';
  const name = user?.account === 'apple' ? 'Apple' : user?.account === 'google' ? 'Google' : '';
  const safe = (t: string) => t.replace(/[<>&"]/g, '');
  const html = user?.account === 'email'
    ? `Open it, tap <b>I already have an account</b>, then <b>Sign in with email</b> (${safe(user.email || '')}) with your password.`
    : name
      ? `Open it and choose <b>Continue with ${name}</b>${user?.email ? ` (${safe(user.email)})` : ''}.`
      : 'Open the e-mail receipt <b>on your phone</b> and tap the link that unlocks the app.';
  $('[data-app-step2]')!.innerHTML = html;
  $('[data-pf-app-step]')!.innerHTML = `Artura Pro works in the app too, with your reminders and the daily widget. ${html}`;
}

// ---------- Profile (#profile)

const STORES: Record<string, string> = {
  app_store: 'App Store', mac_app_store: 'App Store', play_store: 'Google Play',
  rc_billing: 'artura-app.com', stripe: 'artura-app.com', paddle: 'artura-app.com', promotional: 'Offered by Artura',
};

function planName(product: string | null, store: string | null) {
  const p = (product || '').toLowerCase();
  if (store === 'promotional') return 'Artura Pro access';
  if (/lifetime/.test(p)) return 'Lifetime';
  if (/annual|year|12m|p1y/.test(p)) return 'Yearly';
  if (/month|p1m/.test(p)) return 'Monthly';
  if (/week|p1w/.test(p)) return 'Weekly';
  return 'Artura Pro';
}

function fillProfile(user: WebUser | null, status: ProStatus | null) {
  const email = user?.email || '';
  $('[data-pf-name]')!.textContent = email || 'Artura member';
  $('[data-pf-initial]')!.textContent = (email.trim()[0] || 'A').toUpperCase();
  $('[data-pf-method]')!.textContent = user?.account === 'apple' ? 'Signed in with Apple'
    : user?.account === 'google' ? 'Signed in with Google'
      : user?.account === 'email' ? 'Signed in with e-mail'
        : 'Purchase made in this browser';

  const pro = !!status?.pro;
  const badge = $('[data-pf-badge]')!;
  badge.textContent = pro ? 'Active' : 'Inactive';
  badge.classList.toggle('off', !pro);
  const row = (k: string, value: string) => {
    $(`[data-pf-row="${k}"]`)!.hidden = !value;
    const dd = $(`[data-pf-${k}]`);
    if (dd) dd.textContent = value;
  };
  const date = (d: Date | null) => (d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : '');
  row('plan', pro ? planName(status!.product, status!.store) : '');
  $('[data-pf-renews-label]')!.textContent = status?.willRenew ? 'Renews on' : 'Ends on';
  row('renews', pro ? date(status!.expires) : '');
  row('store', pro && status!.store ? STORES[status!.store] ?? '' : '');

  // A web subscription is managed on the payment page; one bought in the app, in the settings of the phone.
  const manage = $<HTMLAnchorElement>('[data-manage]')!;
  const storeBought = pro && ['app_store', 'mac_app_store', 'play_store'].includes(status!.store || '');
  manage.hidden = !(status?.manage && (status.web || storeBought));
  if (status?.manage) manage.href = status.manage;
  const note = $('[data-pf-store-note]')!;
  note.hidden = !storeBought;
  if (storeBought) note.textContent = status!.store === 'play_store'
    ? 'Bought in the app: change or cancel it in Google Play, under Payments & subscriptions.'
    : 'Bought in the app: change or cancel it on your iPhone, in Settings, your name, Subscriptions.';

  const count = done.length;
  $('[data-pf-done]')!.textContent = String(count);
  $('[data-pf-done-label]')!.textContent = `${count === 1 ? 'lesson' : 'lessons'} completed on the web`;
}

async function check(user: WebUser) {
  view('loading');
  try {
    const status = await proStatus(config, user.id);
    currentUser = user;
    currentStatus = status;
    if (!status.pro) {
      if (!user.account) $('[data-nopro-text]')!.textContent = 'The purchase made in this browser is no longer active. Sign in with the account you use in the app, or subscribe again.';
      return view('nopro');
    }
    $('[data-menu]')!.hidden = false;
    fillAppGuide(user);
    fillProfile(user, status);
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
  currentUser = null;
  currentStatus = null;
  $('[data-menu]')!.hidden = true;
  if (location.hash) history.replaceState(null, '', location.pathname + location.search);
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
  if (slug === 'profile') { fillProfile(currentUser, currentStatus); return view('profile'); }
  if (slug && index?.lessons.some((l) => l.slug === slug)) return void openLesson(slug);
  refreshLibrary();
  view('library');
}
window.addEventListener('hashchange', () => { if (index) route(); });
$('[data-back-library]')!.addEventListener('click', () => { location.hash = ''; });

// ---------- Start

const user = savedUser();
if (preview) {
  // A made-up yearly web subscription, to see the profile off the production domain.
  currentUser = user ?? { id: 'preview', account: 'email', email: 'reader@example.com' };
  currentStatus = { pro: true, manage: 'https://example.com', web: true, store: 'rc_billing', product: 'artura_pro_annual', willRenew: true, expires: new Date(Date.now() + 200 * 864e5), since: new Date() };
  $('[data-menu]')!.hidden = false;
  fillAppGuide(currentUser);
  void openLibrary();
}
else if (user) void check(user);
else showSignIn();
