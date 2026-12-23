// /redeem/: a gift code (from /gift/), then the account of the app, then gift-api/gift-redeem gives that account
// a year of Artura Pro (src/pages/redeem.astro).

import { type AccountConfig, type WebUser, mountEmailAuth, platform, prepareApple, providers, renderGoogle, savedUser, saveUser, signInWithApple } from './account';

const config: AccountConfig & { giftApi?: string } = JSON.parse(document.body.dataset.config || '{}');
const $ = <T extends HTMLElement = HTMLElement>(sel: string) => document.querySelector<T>(sel)!;
const $$ = <T extends HTMLElement = HTMLElement>(sel: string) => [...document.querySelectorAll<T>(sel)];

/** Same list as gift-api/gift-redeem/index.ts. */
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

function normalize(input: string): string | null {
  let code = input.toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (code.startsWith('ARTU') && code.length === 14) code = code.slice(4);
  return code.length === 10 && [...code].every((c) => ALPHABET.includes(c)) ? code : null;
}
const pretty = (code: string) => `ARTU-${code.slice(0, 5)}-${code.slice(5)}`;

function view(name: 'welcome' | 'code' | 'account' | 'loading' | 'done') {
  $$('[data-view]').forEach((v) => (v.hidden = v.dataset.view !== name));
  window.scrollTo(0, 0);
}
const say = (el: HTMLElement, text: string) => { el.textContent = text; el.hidden = !text; };

let code = '';

// ---------- 1. The code

const input = $<HTMLInputElement>('[data-code-input]');
function codeError(text: string) {
  view('code');
  say($('[data-code-error]'), text);
}
$('[data-code-form]').addEventListener('submit', (e) => {
  e.preventDefault();
  const c = normalize(input.value);
  if (!c) return codeError('This code doesn\'t look right. It looks like ARTU-XXXXX-XXXXX: check the letters and try again.');
  code = c;
  input.value = pretty(c);
  say($('[data-code-error]'), '');
  showAccount();
});

// ---------- 2. The account

let buttonsReady = false;
function showAccount() {
  view('account');
  say($('[data-account-error]'), '');
  const saved = savedUser();
  // Already signed in on this site with an account of the app (not an anonymous purchase).
  const known = saved?.account ? saved : null;
  $('[data-saved]').hidden = !known;
  $('[data-providers]').hidden = !!known;
  if (known) {
    const how = known.account === 'apple' ? 'Apple' : known.account === 'google' ? 'Google' : 'e-mail';
    $('[data-use-saved]').textContent = known.email ? `Continue as ${known.email}` : `Continue with my ${how} account`;
  }
  if (buttonsReady) return;
  buttonsReady = true;
  const which = providers(config);
  const failed = (e: unknown) => { console.error(e); say($('[data-account-error]'), 'Sign-in did not work. Please try again.'); };
  const apple = $<HTMLButtonElement>('[data-apple]');
  apple.hidden = !which.apple;
  if (which.apple) prepareApple(config).catch((e) => console.error(e));
  apple.addEventListener('click', async () => {
    apple.disabled = true;
    try { const u = await signInWithApple(config); if (u) await redeem(u); } catch (e) { failed(e); } finally { apple.disabled = false; }
  });
  const google = $('[data-google]');
  google.hidden = !which.google;
  if (which.google) renderGoogle(config, google, (u) => void redeem(u), failed).catch((e) => { console.error(e); google.hidden = true; });
  // Creates the account, or signs in when the address has one.
  mountEmailAuth($('[data-ea]'), config, 'auto', redeem);
}
$('[data-use-saved]').addEventListener('click', () => { const u = savedUser(); if (u) void redeem(u); });
$('[data-other]').addEventListener('click', () => { $('[data-saved]').hidden = true; $('[data-providers]').hidden = false; });
$('[data-back]').addEventListener('click', () => view('code'));

// ---------- 3. The gift

const messages: Record<string, string> = {
  invalid_code: 'We couldn\'t find this gift code. Check it and try again, or ask the person who gave it to you.',
  used: 'This gift code has already been used with another account.',
};

async function redeem(user: WebUser) {
  view('loading');
  try {
    const res = await fetch(config.giftApi || '', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, userId: user.id }),
    });
    const body: { ok?: boolean; expires?: string | null; error?: string } = await res.json().catch(() => ({}));
    if (!res.ok || !body.ok) {
      if (body.error && messages[body.error]) return codeError(messages[body.error]);
      view('account');
      return say($('[data-account-error]'), 'Your gift could not be opened right now. Please try again in a moment, or write to support@vikstudios.com.');
    }
    // This browser stays signed in, for the lessons of /learn/.
    saveUser(user);
    done(user, body.expires ?? null);
  } catch (e) {
    console.error(e);
    view('account');
    say($('[data-account-error]'), 'Check your connection and try again.');
  }
}

function done(user: WebUser, expires: string | null) {
  const date = expires ? new Date(expires).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
  $('[data-until]').textContent = date ? `A year of Artura Pro, until ${date}. Enjoy!` : 'Your year of Artura Pro has started. Enjoy!';
  const safe = (t: string) => t.replace(/[<>&"]/g, '');
  const email = user.email ? ` (${safe(user.email)})` : '';
  $('[data-app-step]').innerHTML = user.account === 'email'
    ? `Tap <b>I already have an account</b>, then <b>Sign in with email</b>${email} with your password.`
    : `Tap <b>I already have an account</b>, then <b>Continue with ${user.account === 'apple' ? 'Apple' : 'Google'}</b>${email}.`;
  const os = platform();
  $$<HTMLElement>('[data-store]').forEach((a) => { a.hidden = os !== 'desktop' && a.dataset.store !== os; });
  $('[data-app-qr]').hidden = os !== 'desktop';
  view('done');
}

// ---------- Start: /redeem/?code=ARTU-… comes from the link the buyer sent.

const params = new URLSearchParams(location.search);
const fromLink = normalize(params.get('code') || '');
if (fromLink) {
  code = fromLink;
  input.value = pretty(fromLink);
  // Who offers it and their note, if the buyer wrote them (shown as text only).
  const from = (params.get('from') || '').trim().slice(0, 40);
  const note = (params.get('msg') || '').trim().slice(0, 200);
  if (from) $('[data-from]').textContent = from;
  say($('[data-msg]'), note);
  // The code stays out of the address bar and the history.
  history.replaceState(null, '', location.pathname);
  view('welcome');
  let opened = false;
  const open = () => {
    if (opened) return;
    opened = true;
    $('[data-box]').classList.add('open');
    confetti();
    setTimeout(showAccount, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1400);
  };
  $('[data-box]').addEventListener('click', open);
  $('[data-open]').addEventListener('click', open);
}

/** A short burst of paper confetti over the gift. */
function confetti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const box = $('[data-box]').getBoundingClientRect();
  const colors = ['#ffb000', '#0061ef', '#ff5a5f', '#22b573', '#ffffff'];
  for (let i = 0; i < 70; i++) {
    const bit = document.createElement('i');
    bit.className = 'gf-confetti';
    bit.style.left = `${box.left + box.width / 2}px`;
    bit.style.top = `${box.top + box.height / 3}px`;
    bit.style.background = colors[i % colors.length];
    const angle = Math.random() * Math.PI * 2;
    const dist = 90 + Math.random() * 180;
    bit.style.setProperty('--x', `${Math.cos(angle) * dist}px`);
    bit.style.setProperty('--y', `${Math.sin(angle) * dist - 120}px`);
    bit.style.setProperty('--r', `${Math.random() * 720 - 360}deg`);
    bit.style.animationDelay = `${Math.random() * 120}ms`;
    document.body.append(bit);
    setTimeout(() => bit.remove(), 1800);
  }
}
