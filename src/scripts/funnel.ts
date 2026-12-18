// The paid path at /start/ (src/pages/start.astro): shows one step at a time, keeps the answers, then sells
// Artura Pro with RevenueCat Web Billing and hands the purchase to the app with RevenueCat's redemption link.

type Config = {
  rcKey: string;
  rcSandboxKey: string;
  liveHosts: string[];
  offering: string;
  sample: { yearly: number; monthly: number; currency: string; trialDays: number };
  metaPixel: string;
  supabaseUrl: string;
  supabaseKey: string;
  googleClientId: string;
  appleServicesId: string;
};
type Answers = {
  goals: string[]; recognize?: string; knowledge?: string; museum?: string; minutes?: string;
  hours: number; score: number; email?: string; redeem?: string; userId?: string;
  /** Signed in with this provider: userId is then the account id, the one the app gives to RevenueCat. */
  account?: 'apple' | 'google';
};
type Plan = 'yearly' | 'monthly';
// What the offer screen needs from a RevenueCat package (or from the sample prices).
type Offer = { price: string; trialDays: number; amount: number; currency: string; pkg?: unknown };

const config: Config = JSON.parse(document.body.dataset.config || '{}');
const KEY = 'artura.start';
const $ = <T extends HTMLElement = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector<T>(sel);
const $$ = <T extends HTMLElement = HTMLElement>(sel: string, root: ParentNode = document) => [...root.querySelectorAll<T>(sel)];

const steps = $$('.step');
const names = steps.map((s) => s.dataset.step!);
const answers: Answers = { goals: [], hours: 4, score: 0, ...read() };
let index = 0;

function read(): Partial<Answers> {
  try { return JSON.parse(sessionStorage.getItem(KEY) || '{}'); } catch { return {}; }
}
function save() {
  try { sessionStorage.setItem(KEY, JSON.stringify(answers)); } catch { /* private mode: the answers live for this page only */ }
}

// ---------- Steps

function show(i: number, push = true) {
  index = Math.max(0, Math.min(i, steps.length - 1));
  steps.forEach((s, n) => (s.hidden = n !== index));
  const name = names[index];
  const done = name === 'done';
  const bar = $('[data-bar]')!;
  const percent = done ? 100 : Math.round((index / (steps.length - 2)) * 100);
  bar.style.width = `${percent}%`;
  bar.parentElement!.setAttribute('aria-valuenow', String(percent));
  // No going back from the welcome, the loader or after the payment.
  $('[data-back]')!.hidden = index === 0 || done || name === 'loading';
  if (push) history.pushState({ step: index }, '', `#${name}`);
  window.scrollTo(0, 0);
  enter(name);
  track('ViewContent', { content_name: name });
}
const next = () => show(index + 1);

function enter(name: string) {
  if (name === 'test') startQuiz();
  if (name === 'test-result') showScore();
  if (name === 'phone-result') $('[data-days]')!.textContent = String(Math.round((answers.hours * 365) / 24));
  if (name === 'loading') runLoader();
  if (name === 'plan') { fillPlan(); void loadOffers(); }
  if (name === 'email') void showAccounts();
  if (name === 'offer') void fillOffer();
  if (name === 'done') fillDone();
}

window.addEventListener('popstate', (e) => {
  const target = typeof e.state?.step === 'number' ? e.state.step : 0;
  // After the payment, "back" stays on the last screen.
  show(answers.redeem !== undefined ? names.indexOf('done') : names[target] === 'loading' ? target - 1 : target, false);
});
$('[data-back]')!.addEventListener('click', () => history.back());
$$('[data-next]').forEach((b) => b.addEventListener('click', next));

// One answer: chosen, then on to the next step.
$$('[data-single]').forEach((group) => {
  const key = group.dataset.single as 'recognize' | 'knowledge' | 'museum' | 'minutes';
  $$('button', group).forEach((b) => {
    b.setAttribute('aria-pressed', String(answers[key] === b.dataset.value));
    b.addEventListener('click', () => {
      answers[key] = b.dataset.value;
      save();
      $$('button', group).forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
      setTimeout(next, 220);
    });
  });
});

// Several answers: "Continue" wakes up with the first one.
$$('[data-multi]').forEach((group) => {
  const cta = $<HTMLButtonElement>('[data-next]', group.closest('.step')!)!;
  const sync = () => {
    $$('button', group).forEach((b) => b.setAttribute('aria-pressed', String(answers.goals.includes(b.dataset.value!))));
    cta.disabled = answers.goals.length === 0;
  };
  $$('button', group).forEach((b) => b.addEventListener('click', () => {
    const v = b.dataset.value!;
    answers.goals = answers.goals.includes(v) ? answers.goals.filter((g) => g !== v) : [...answers.goals, v];
    save();
    sync();
  }));
  sync();
});

// ---------- Test

let question = 0;
function startQuiz() {
  question = 0;
  answers.score = 0;
  $$('.quiz').forEach((q, i) => {
    q.hidden = i !== 0;
    $$<HTMLButtonElement>('button', q).forEach((b) => { b.className = ''; b.disabled = false; });
  });
  $('[data-quiz-count]')!.textContent = `Painting 1 of ${$$('.quiz').length}`;
}
$$('.quiz').forEach((q) => $$('button', q).forEach((b) => b.addEventListener('click', () => {
  const right = b.dataset.value === q.dataset.answer;
  if (right) answers.score += 1;
  $$<HTMLButtonElement>('button', q).forEach((o) => {
    o.disabled = true;
    if (o.dataset.value === q.dataset.answer) o.className = 'right';
  });
  if (!right) b.className = 'wrong';
  save();
  setTimeout(() => {
    const all = $$('.quiz');
    question += 1;
    if (question >= all.length) return next();
    all.forEach((o, i) => (o.hidden = i !== question));
    $('[data-quiz-count]')!.textContent = `Painting ${question + 1} of ${all.length}`;
  }, 900);
})));

function showScore() {
  const total = $$('.quiz').length;
  $('[data-score]')!.textContent = String(answers.score);
  const [title, text] = answers.score === total
    ? ['Impressive', 'You know the names. Artura gives you what is behind them: the details, the stories, the why.']
    : answers.score >= 3
      ? ['Solid base', 'You know the classics. In a month, you will know the story behind each one, and many more.']
      : ['Good start', 'In a month, you will name them all, and you will know the story behind each one.'];
  $('[data-score-title]')!.textContent = title;
  $('[data-score-text]')!.textContent = text;
}

// ---------- Phone time

const hours = $<HTMLInputElement>('[data-hours]')!;
const hoursLabel = () => {
  const h = Number(hours.value);
  $('[data-hours-label]')!.textContent = Number.isInteger(h) ? `${h}h` : `${Math.floor(h)}h 30`;
};
hours.value = String(answers.hours);
hoursLabel();
hours.addEventListener('input', () => { answers.hours = Number(hours.value); hoursLabel(); save(); });

// ---------- Program

function runLoader() {
  const lines = $$('[data-checks] li');
  lines.forEach((l) => l.classList.remove('on'));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gap = reduced ? 250 : 800;
  lines.forEach((l, i) => setTimeout(() => l.classList.add('on'), gap * (i + 1)));
  setTimeout(() => { if (names[index] === 'loading') next(); }, gap * (lines.length + 1));
}

function fillPlan() {
  const minutes = Number(answers.minutes || 5);
  const total = minutes * 30;
  $('[data-plan-hours]')!.textContent = total % 60 === 0 ? `${total / 60} h` : `${Math.floor(total / 60)} h ${total % 60}`;
  $('[data-plan-goal]')!.textContent = answers.goals[0] || 'Learn about art';
  $('[data-plan-level]')!.textContent = answers.knowledge || 'Beginner';
  $('[data-plan-minutes]')!.textContent = `${minutes} min`;
}

// ---------- E-mail

$<HTMLFormElement>('[data-email-form]')!.addEventListener('submit', (e) => {
  e.preventDefault();
  const input = $<HTMLInputElement>('#fn-email')!;
  const email = input.value.trim();
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
  $('[data-email-error]')!.hidden = valid;
  input.setAttribute('aria-invalid', String(!valid));
  if (!valid) return input.focus();
  answers.email = email;
  save();
  track('Lead');
  next();
});
if (answers.email) $<HTMLInputElement>('#fn-email')!.value = answers.email;

// ---------- Account: the Apple or Google account of the app (same Supabase sign-in as the app, by id token)

const previewMode = new URLSearchParams(location.search).has('preview');
let accountsShown = false;

function script(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src; s.async = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error(`Could not load ${src}`));
    document.head.append(s);
  });
}

/** A random nonce and its SHA-256 (hex): the hash goes to Apple or Google, the raw one to Supabase. */
async function makeNonce(): Promise<{ raw: string; hashed: string }> {
  const hex = (bytes: Uint8Array) => [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
  const raw = hex(crypto.getRandomValues(new Uint8Array(16)));
  const hashed = hex(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw))));
  return { raw, hashed };
}

function accountError(message: string) {
  const error = $('[data-social-error]')!;
  error.textContent = message;
  error.hidden = !message;
}

/** Trades the provider's id token for the Supabase account, whose id becomes the RevenueCat customer. */
async function signedIn(provider: 'apple' | 'google', idToken: string, nonce: string) {
  accountError('');
  try {
    const res = await fetch(`${config.supabaseUrl}/auth/v1/token?grant_type=id_token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: config.supabaseKey, Authorization: `Bearer ${config.supabaseKey}` },
      body: JSON.stringify({ provider, id_token: idToken, nonce }),
    });
    const json = res.ok ? await res.json() : null;
    const id: string | undefined = json?.user?.id;
    if (!id) throw new Error(`Sign-in refused (${res.status})`);
    answers.userId = id;
    answers.account = provider;
    answers.email = json.user.email || answers.email;
    save();
    // The prices may already be loaded for an anonymous customer: the purchase must go to the account.
    await loading?.catch(() => {});
    if (purchases && purchases.getAppUserId() !== id) await purchases.changeUser(id);
    track('Lead');
    next();
  } catch (e) {
    console.error(e);
    accountError('Sign-in did not work. Try again, or continue with your e-mail address.');
  }
}

/** Shows the buttons that are configured (src/config.ts); with ?preview, both, connected to nothing. */
async function showAccounts() {
  if (accountsShown) return;
  accountsShown = true;
  const ready = !!(config.supabaseUrl && config.supabaseKey);
  const google = previewMode || (ready && !!config.googleClientId);
  const apple = previewMode || (ready && !!config.appleServicesId);
  if (!google && !apple) return;
  $('[data-social]')!.hidden = false;
  $('[data-account-sub]')!.textContent = 'Use the account you will sign in to the app with: Artura Pro unlocks there on its own.';
  const appleButton = $<HTMLButtonElement>('[data-apple]')!;
  const googleRow = $('[data-google]')!;
  appleButton.hidden = !apple;
  googleRow.hidden = !google;
  const sample = () => accountError('Preview: sign-in is not connected yet.');

  if (apple) appleButton.addEventListener('click', async () => {
    if (previewMode) return sample();
    appleButton.disabled = true;
    try {
      type AppleAuth = { auth: { init(o: object): void; signIn(): Promise<{ authorization: { id_token: string } }> } };
      const w = window as unknown as { AppleID?: AppleAuth };
      if (!w.AppleID) await script('https://appleid.cdn-apple.com/appleauth/static/jsapi/appleid/1/en_US/appleid.auth.js');
      const nonce = await makeNonce();
      w.AppleID!.auth.init({ clientId: config.appleServicesId, scope: 'email', redirectURI: `${location.origin}/start/`, usePopup: true, nonce: nonce.hashed });
      const result = await w.AppleID!.auth.signIn();
      await signedIn('apple', result.authorization.id_token, nonce.raw);
    } catch (e) {
      // Closing Apple's window is not an error to show.
      if ((e as { error?: string })?.error !== 'popup_closed_by_user') { console.error(e); accountError('Sign-in did not work. Try again, or continue with your e-mail address.'); }
    } finally {
      appleButton.disabled = false;
    }
  });

  if (google && previewMode) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'fn-google-sample'; b.textContent = 'Continue with Google';
    b.addEventListener('click', sample);
    googleRow.append(b);
  } else if (google) {
    try {
      type Gsi = { accounts: { id: { initialize(o: object): void; renderButton(el: HTMLElement, o: object): void } } };
      await script('https://accounts.google.com/gsi/client');
      const nonce = await makeNonce();
      const g = (window as unknown as { google: Gsi }).google.accounts.id;
      g.initialize({ client_id: config.googleClientId, nonce: nonce.hashed, callback: (r: { credential: string }) => void signedIn('google', r.credential, nonce.raw) });
      g.renderButton(googleRow, { type: 'standard', theme: 'outline', size: 'large', shape: 'pill', text: 'continue_with', logo_alignment: 'center', locale: 'en', width: Math.min(400, googleRow.clientWidth) });
    } catch (e) {
      console.error(e);
      googleRow.hidden = true;
    }
  }
}

// ---------- Offer (RevenueCat Web Billing)

let purchases: import('@revenuecat/purchases-js').Purchases | null = null;
let offers: Record<Plan, Offer | null> | null = null;
let loading: Promise<void> | null = null;
let plan: Plan = 'yearly';

/** ISO 8601 duration of a trial ("P3D", "P1W") in days. */
function days(iso: string | null | undefined): number {
  const m = /^P(?:(\d+)W)?(?:(\d+)D)?$/.exec(iso || '');
  return m ? Number(m[1] || 0) * 7 + Number(m[2] || 0) : 0;
}

function money(amount: number, currency: string): string {
  return new Intl.NumberFormat(navigator.language, { style: 'currency', currency }).format(amount);
}

/** Loaded while the visitor reads the program, so that the prices are there when the offer opens. */
function loadOffers(): Promise<void> {
  loading ??= (async () => {
    // The real key on the production domain only: previews and localhost pay with test cards.
    const key = config.liveHosts.includes(location.hostname) ? config.rcKey : config.rcSandboxKey;
    if (!key || new URLSearchParams(location.search).has('preview')) {
      // Preview: no RevenueCat key (src/config.ts) or ?preview, sample prices and no payment.
      const { yearly, monthly, currency, trialDays } = config.sample;
      offers = {
        yearly: { price: money(yearly, currency), trialDays, amount: yearly, currency },
        monthly: { price: money(monthly, currency), trialDays: 0, amount: monthly, currency },
      };
      return;
    }
    const { Purchases } = await import('@revenuecat/purchases-js');
    answers.userId ??= Purchases.generateRevenueCatAnonymousAppUserId();
    save();
    purchases = Purchases.configure({ apiKey: key, appUserId: answers.userId });
    const all = await purchases.getOfferings();
    const offering = all.all[config.offering] ?? all.current;
    const offer = (pkg: import('@revenuecat/purchases-js').Package | null | undefined): Offer | null => {
      if (!pkg) return null;
      const option = pkg.webBillingProduct.defaultSubscriptionOption;
      const price = option?.base.price ?? pkg.webBillingProduct.currentPrice;
      return { price: price.formattedPrice, trialDays: days(option?.trial?.periodDuration), amount: price.amountMicros / 1e6, currency: price.currency, pkg };
    };
    offers = { yearly: offer(offering?.annual), monthly: offer(offering?.monthly) };
    if (!offers.yearly && !offers.monthly) throw new Error('No plan in the offering');
  })();
  return loading;
}

async function fillOffer() {
  const error = $('[data-offer-error]')!;
  const buy = $<HTMLButtonElement>('[data-buy]')!;
  error.hidden = true;
  try {
    await loadOffers();
  } catch {
    loading = null;
    buy.disabled = true;
    error.textContent = 'The plans could not be loaded. Check your connection and reload the page.';
    error.hidden = false;
    return;
  }
  const { yearly, monthly } = offers!;
  $('[data-plan="yearly"]')!.hidden = !yearly;
  $('[data-plan="monthly"]')!.hidden = !monthly;
  if (yearly) {
    $('[data-yearly-price]')!.textContent = `${yearly.price} / year`;
    // The yearly plan as a daily price, and what it saves over twelve monthly payments.
    $('[data-yearly-day]')!.textContent = `${money(yearly.amount / 365, yearly.currency)} per day`;
    const saved = monthly && monthly.currency === yearly.currency ? Math.round((1 - yearly.amount / (monthly.amount * 12)) * 100) : 0;
    const badge = $('[data-yearly-badge]')!;
    badge.hidden = yearly.trialDays === 0 && saved <= 0;
    badge.textContent = yearly.trialDays ? `${yearly.trialDays} days free` : `Save ${saved}%`;
  }
  if (monthly) $('[data-monthly-price]')!.textContent = `${monthly.price} / month`;
  select(yearly ? 'yearly' : 'monthly');
  buy.disabled = false;
  track('InitiateCheckout');
}

function select(choice: Plan) {
  plan = choice;
  const offer = offers?.[plan];
  if (!offer) return;
  $$('[data-plan]').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.plan === plan)));
  const trial = offer.trialDays;
  const period = plan === 'yearly' ? 'year' : 'month';
  $('[data-offer-title]')!.textContent = trial ? `Start your ${trial} days of Artura Pro` : 'Unlock Artura Pro';
  $('[data-timeline]')!.hidden = !trial;
  $('[data-tl-end]')!.textContent = `Day ${trial}`;
  $('[data-tl-text]')!.textContent = `${offer.price} per ${period}. Cancel before then and you pay nothing.`;
  $('[data-buy]')!.textContent = trial ? 'Start free trial' : 'Continue';
  $('[data-terms-line]')!.textContent = trial
    ? `${trial} days free, then ${offer.price} per ${period}.`
    : `${offer.price} per ${period}, billed today. Cancel anytime.`;
}
$$('[data-plan]').forEach((b) => b.addEventListener('click', () => select(b.dataset.plan as Plan)));

$('[data-buy]')!.addEventListener('click', async () => {
  const offer = offers?.[plan];
  const error = $('[data-offer-error]')!;
  const buy = $<HTMLButtonElement>('[data-buy]')!;
  if (!offer) return;
  error.hidden = true;
  if (!purchases || !offer.pkg) {
    error.textContent = 'Preview: the payment is not connected yet.';
    error.hidden = false;
    return;
  }
  buy.disabled = true;
  track('AddPaymentInfo');
  try {
    const { ErrorCode, PurchasesError } = await import('@revenuecat/purchases-js');
    try {
      const result = await purchases.purchase({
        rcPackage: offer.pkg as import('@revenuecat/purchases-js').Package,
        customerEmail: answers.email,
        selectedLocale: navigator.language,
        skipSuccessPage: true,
        metadata: campaign(),
      });
      answers.redeem = result.redemptionInfo?.redeemUrl ?? '';
      save();
      track(offer.trialDays ? 'StartTrial' : 'Purchase', { value: offer.amount, currency: offer.currency, predicted_ltv: offer.amount });
      show(names.indexOf('done'));
    } catch (e) {
      // Closing the payment window is not an error to show.
      if (!(e instanceof PurchasesError && e.errorCode === ErrorCode.UserCancelledError)) {
        error.textContent = 'The payment did not go through. You have not been charged. Please try again.';
        error.hidden = false;
      }
    }
  } finally {
    buy.disabled = false;
  }
});

/** Campaign parameters of the ad that brought the visitor, kept with the purchase in RevenueCat. */
function campaign(): Record<string, string> {
  const out: Record<string, string> = {};
  const params = new URLSearchParams(sessionStorage.getItem(`${KEY}.query`) || location.search);
  for (const k of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid']) {
    const v = params.get(k);
    if (v) out[k] = v.slice(0, 200);
  }
  return out;
}
try {
  if (location.search && !sessionStorage.getItem(`${KEY}.query`)) sessionStorage.setItem(`${KEY}.query`, location.search);
} catch { /* private mode */ }

function fillDone() {
  const link = $<HTMLAnchorElement>('[data-redeem]')!;
  if (answers.account) {
    const name = answers.account === 'apple' ? 'Apple' : 'Google';
    $('[data-redeem-how]')!.textContent = `Sign in to the app with the same ${name} account and Artura Pro is there. Or tap this button on the phone where the app is installed.`;
  }
  if (answers.redeem) {
    link.href = answers.redeem;
  } else {
    // No link (already given, or not enabled in RevenueCat): the receipt e-mail has it.
    link.hidden = true;
    $('[data-redeem-note]')!.textContent = 'Open the link in your receipt e-mail on the phone where Artura is installed.';
  }
}

// ---------- Meta pixel, only after the visitor accepts

type Fbq = ((...args: unknown[]) => void) & { queue: unknown[]; loaded: boolean; version: string; push: unknown; callMethod?: (...a: unknown[]) => void };
let pixel = false;

function track(event: string, data: Record<string, unknown> = {}) {
  if (pixel) (window as unknown as { fbq: Fbq }).fbq('track', event, data);
}

function startPixel() {
  if (pixel || !config.metaPixel) return;
  const w = window as unknown as { fbq?: Fbq; _fbq?: Fbq };
  const fbq = function (...args: unknown[]) {
    if (fbq.callMethod) fbq.callMethod(...args); else fbq.queue.push(args);
  } as Fbq;
  fbq.queue = []; fbq.loaded = true; fbq.version = '2.0'; fbq.push = fbq;
  w.fbq = fbq; w._fbq = fbq;
  const s = document.createElement('script');
  s.async = true;
  s.src = 'https://connect.facebook.net/en_US/fbevents.js';
  document.head.append(s);
  fbq('init', config.metaPixel);
  fbq('track', 'PageView');
  pixel = true;
}

if (config.metaPixel) {
  let choice: string | null = null;
  try { choice = localStorage.getItem(`${KEY}.consent`); } catch { /* private mode */ }
  const banner = $('[data-consent]')!;
  const answer = (yes: boolean) => {
    try { localStorage.setItem(`${KEY}.consent`, yes ? 'yes' : 'no'); } catch { /* private mode */ }
    banner.hidden = true;
    if (yes) startPixel();
  };
  if (choice === 'yes') startPixel();
  else if (choice === null) banner.hidden = false;
  $('[data-consent-yes]')!.addEventListener('click', () => answer(true));
  $('[data-consent-no]')!.addEventListener('click', () => answer(false));
}

// ---------- Start: a paid visitor who reloads comes back to the last screen, everyone else starts at the top.

history.replaceState({ step: 0 }, '', location.pathname + location.search);
show(answers.redeem !== undefined ? names.indexOf('done') : 0, false);
