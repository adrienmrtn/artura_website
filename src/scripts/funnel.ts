// The paid path at /start/ (src/pages/start.astro): shows one step at a time, keeps the answers, then sells
// Artura Pro with RevenueCat Web Billing and hands the purchase to the app with RevenueCat's redemption link.

import { type AccountConfig, type WebUser, inAppBrowser, mountEmailAuth, platform, proStatus, providers, rcKey, renderGoogle, prepareApple, saveUser, signInWithApple } from './account';
import { type LessonData, playLesson, previewBlocks } from './lesson';

type Config = AccountConfig & {
  offering: string;
  sample: { yearly: number; monthly: number; currency: string; trialDays: number };
  metaPixel: string;
  appStore: string | null;
  googlePlay: string | null;
  appLink: string;
};
type Answers = {
  goals: string[]; recognize?: string; knowledge?: string; museum?: string; minutes?: string;
  hours: number; score: number; results?: boolean[]; email?: string; redeem?: string; userId?: string;
  /** Signed in with this provider: userId is then the account id, the one the app gives to RevenueCat. */
  account?: 'apple' | 'google' | 'email';
  /** Signed in with an account that already has Artura Pro: nothing was bought here. */
  already?: boolean;
  /** Painting of the course preview. */
  course?: string;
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
  if (name === 'phone-result') showYear();
  countUp(name);
  if (name === 'loading') runLoader();
  if (name === 'plan') { fillPlan(); void loadOffers(); }
  if (name === 'email') void showAccounts();
  // The thumbnails of the course preview load while the visitor reads the step before.
  if (name === 'abilities' || name === 'course') fillCourses();
  if (name === 'lesson') startLesson();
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
  answers.results = [];
  $$('.quiz').forEach((q, i) => {
    q.hidden = i !== 0;
    $$<HTMLButtonElement>('button', q).forEach((b) => { b.className = ''; b.disabled = false; });
  });
  $('[data-quiz-count]')!.textContent = `Painting 1 of ${$$('.quiz').length}`;
}
$$('.quiz').forEach((q) => $$('button', q).forEach((b) => b.addEventListener('click', () => {
  const right = b.dataset.value === q.dataset.answer;
  if (right) answers.score += 1;
  (answers.results ??= [])[question] = right;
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
  $$<HTMLElement>('[data-score-row] li').forEach((li, i) => {
    li.className = answers.results?.[i] ? 'ok' : 'no';
    li.style.setProperty('--i', String(i));
  });
  const [title, text] = answers.score === total
    ? ['Impressive', 'You know the names. Artura gives you what is behind them: the details, the stories, the why.']
    : answers.score >= 3
      ? ['Solid base', 'You know the classics. In a month, you will know the story behind each one, and many more.']
      : ['Good start', 'In a month, you will name them all, and you will know the story behind each one.'];
  $('[data-score-title]')!.textContent = title;
  $('[data-score-text]')!.textContent = text;
}

/** Numbers that count up when their step shows ("26 seconds"). */
function countUp(name: string) {
  const step = steps[names.indexOf(name)];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  $$<HTMLElement>('[data-count]', step).forEach((el) => {
    const to = Number(el.dataset.count);
    if (still) { el.textContent = String(to); return; }
    const start = performance.now();
    const tick = (t: number) => {
      const k = Math.min(1, (t - start - 300) / 1900);
      el.textContent = String(Math.round(to * (k <= 0 ? 0 : 1 - (1 - k) ** 3)));
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}

/** A year of days: the phone's share in blue, 5 minutes a day of art in gold. */
function showYear() {
  const phone = Math.round((answers.hours * 365) / 24);
  const art = Math.max(1, Math.round((5 * 365) / (60 * 24)));
  $('[data-days]')!.textContent = String(phone);
  $('[data-year]')!.innerHTML = Array.from({ length: 365 }, (_, i) =>
    i < phone ? `<i class="p" style="--i:${i}"></i>` : i < phone + art ? '<i class="a"></i>' : '<i></i>').join('');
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

// E-mail and password: the same account as in the app (src/components/EmailAuth.astro). If Supabase still asks for
// the address to be confirmed, the visitor goes on without an account: the receipt's link unlocks the app.
const emailForm = $<HTMLFormElement>('[data-ea]')!;
mountEmailAuth(emailForm, config, 'auto', (u) => signedIn(u), (email) => {
  answers.email = email;
  save();
  track('Lead');
  next();
});
if (answers.email) $<HTMLInputElement>('[data-ea-email]')!.value = answers.email;
$('[data-ea-reveal]')!.addEventListener('click', (e) => {
  (e.currentTarget as HTMLElement).hidden = true;
  emailForm.hidden = false;
  $<HTMLInputElement>('[data-ea-email]')!.focus();
});

// ---------- Course preview: choose a painting, then the beginning of its lesson, as in the app's onboarding

const courses: LessonData[] = JSON.parse($('#fn-courses')?.textContent || '[]');

function fillCourses() {
  const list = $('[data-courses]')!;
  if (!list.childElementCount) {
    for (const c of courses) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'course';
      b.setAttribute('aria-pressed', String(answers.course === c.slug));
      const img = document.createElement('img');
      img.src = c.image.thumb || c.image.large; img.alt = ''; img.width = 56; img.height = 56;
      const text = document.createElement('span');
      const t = document.createElement('b');
      t.textContent = c.title;
      const m = document.createElement('span');
      m.textContent = `${c.artist}, ${c.year}`;
      text.append(t, m);
      b.append(img, text);
      b.addEventListener('click', () => {
        answers.course = c.slug;
        save();
        $$('button', list).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        $<HTMLButtonElement>('[data-course-go]')!.disabled = false;
      });
      list.append(b);
    }
  }
  $<HTMLButtonElement>('[data-course-go]')!.disabled = !answers.course;
}

function startLesson() {
  const course = courses.find((c) => c.slug === answers.course) ?? courses[0];
  if (!course) return next();
  playLesson($('[data-lesson]')!, course, previewBlocks(course.lesson), {
    pill: 'Your first guided tour',
    finishLabel: 'Finish the tour',
    onFinish: () => { track('ViewContent', { content_name: `lesson:${course.slug}` }); next(); },
  });
}
$('[data-lesson-skip]')?.addEventListener('click', next);

// ---------- Account: the Apple or Google account of the app (src/scripts/account.ts)

const previewMode = new URLSearchParams(location.search).has('preview');
let accountsShown = false;

function accountError(message: string) {
  const error = $('[data-social-error]')!;
  error.textContent = message;
  error.hidden = !message;
}
const SIGN_IN_FAILED = 'Sign-in did not work. Try again, or continue with your e-mail.';
/** The reason, in small, so that a screenshot tells what went wrong. */
const why = (e: unknown) => {
  const code = (e as { error?: string })?.error || (e instanceof Error ? e.message : String(e));
  return `${SIGN_IN_FAILED} (${String(code).slice(0, 80)})`;
};

/** Signed in: the account id becomes the RevenueCat customer, so the app finds Artura Pro on sign-in. */
async function signedIn(user: WebUser) {
  accountError('');
  answers.userId = user.id;
  answers.account = user.account;
  answers.email = user.email || answers.email;
  save();
  saveUser(user);
  track('Lead');
  try {
    // The prices may already be loaded for an anonymous customer: the purchase must go to the account.
    await loading?.catch(() => {});
    if (purchases && purchases.getAppUserId() !== user.id) await purchases.changeUser(user.id);
    // Already Pro with this account (in the app, or here before): nothing to buy.
    const status = await proStatus(config, user.id);
    if (status.pro) {
      answers.already = true;
      answers.redeem = '';
      save();
      return show(names.indexOf('done'));
    }
  } catch (e) {
    console.error(e);
  }
  next();
}

/** Shows the buttons that are configured (src/config.ts); with ?preview, both, connected to nothing. */
async function showAccounts() {
  if (accountsShown) return;
  accountsShown = true;
  const which = providers(config, previewMode);
  // In Instagram's or Facebook's browser, the e-mail only: the app then unlocks with the link sent by e-mail.
  // In Instagram's or Facebook's browser, Apple and Google don't work: the e-mail form only.
  if (inAppBrowser() && !previewMode) return;
  if (!which.apple && !which.google) return;
  $('[data-social]')!.hidden = false;
  // Apple and Google first; the e-mail form opens from the small link under them.
  $('[data-ea]')!.hidden = true;
  const appleButton = $<HTMLButtonElement>('[data-apple]')!;
  const googleRow = $('[data-google]')!;
  appleButton.hidden = !which.apple;
  googleRow.hidden = !which.google;
  const sample = () => accountError('Preview: sign-in is not connected yet.');

  if (which.apple && !previewMode) prepareApple(config).catch((e) => console.error(e));
  if (which.apple) appleButton.addEventListener('click', async () => {
    if (previewMode) return sample();
    appleButton.disabled = true;
    try {
      const user = await signInWithApple(config);
      if (user) await signedIn(user);
    } catch (e) {
      console.error(e);
      accountError(why(e));
    } finally {
      appleButton.disabled = false;
    }
  });

  if (which.google && previewMode) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'fn-google-sample'; b.textContent = 'Continue with Google';
    b.addEventListener('click', sample);
    googleRow.append(b);
  } else if (which.google) {
    renderGoogle(config, googleRow, (u) => void signedIn(u), (e) => { console.error(e); accountError(why(e)); })
      .catch((e) => { console.error(e); googleRow.hidden = true; });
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
    const key = rcKey(config);
    if (!key || previewMode) {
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
  const buttons = $$<HTMLButtonElement>('[data-buy]');
  error.hidden = true;
  try {
    await loadOffers();
  } catch {
    loading = null;
    buttons.forEach((b) => (b.disabled = true));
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
  if (yearly) $('[data-yearly-month]')!.textContent = `${money(yearly.amount / 12, yearly.currency)} / month, billed yearly`;
  if (monthly) {
    $('[data-monthly-price]')!.textContent = `${monthly.price} / month`;
    $('[data-monthly-day]')!.textContent = `${money(monthly.amount / 30, monthly.currency)} per day`;
  }
  // The program built from the answers, above the plans.
  $('[data-chip-minutes]')!.textContent = `${answers.minutes || 5} min a day`;
  $('[data-chip-level]')!.textContent = answers.knowledge || 'Beginner';
  select(yearly ? 'yearly' : 'monthly');
  buttons.forEach((b) => (b.disabled = false));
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
  $$('[data-buy]').forEach((b) => (b.textContent = trial ? 'Start free trial' : 'Get Artura Pro'));
  $('[data-terms-line]')!.textContent = trial
    ? `${trial} days free, then ${offer.price} per ${period}.`
    : `${offer.price} per ${period}, billed today. Cancel anytime.`;
}
$$('[data-plan]').forEach((b) => b.addEventListener('click', () => select(b.dataset.plan as Plan)));

const buy = async () => {
  const offer = offers?.[plan];
  const error = $('[data-offer-error]')!;
  const buttons = $$<HTMLButtonElement>('[data-buy]');
  if (!offer) return;
  error.hidden = true;
  if (!purchases || !offer.pkg) {
    error.textContent = 'Preview: the payment is not connected yet.';
    error.hidden = false;
    error.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }
  buttons.forEach((b) => (b.disabled = true));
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
      // This browser keeps its customer, for the lessons of /learn/.
      saveUser({ id: answers.userId!, account: answers.account, email: answers.email });
      track(offer.trialDays ? 'StartTrial' : 'Purchase', { value: offer.amount, currency: offer.currency, predicted_ltv: offer.amount });
      show(names.indexOf('done'));
    } catch (e) {
      // Closing the payment window is not an error to show.
      if (!(e instanceof PurchasesError && e.errorCode === ErrorCode.UserCancelledError)) {
        error.textContent = 'The payment did not go through. You have not been charged. Please try again.';
        error.hidden = false;
        error.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  } finally {
    buttons.forEach((b) => (b.disabled = false));
  }
};
$$('[data-buy]').forEach((b) => b.addEventListener('click', () => void buy()));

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

/** The last screen: how to get Artura Pro on the phone, for this phone (or for a computer). */
function fillDone() {
  const os = platform();
  $('[data-done]')!.dataset.os = os;
  if (answers.already) {
    $('[data-done-title]')!.textContent = 'You already have Artura Pro';
    $('[data-done-sub]')!.textContent = 'This account has Artura Pro already, so there is nothing to pay. Here is how to use it.';
  }
  // 1. The app, for this phone. A computer gets the QR code and both stores.
  const store = $<HTMLAnchorElement>('[data-store]')!;
  if (os === 'ios' && config.appStore) { store.href = config.appStore; store.textContent = 'Download on the App Store'; }
  else if (os === 'android' && config.googlePlay) { store.href = config.googlePlay; store.textContent = 'Get it on Google Play'; }
  else store.href = config.appLink;
  // 2. Pro in the app: the same account, or the redemption link of an anonymous purchase.
  const name = answers.account === 'apple' ? 'Apple' : 'Google';
  const viaEmail = answers.account === 'email';
  const how = $('[data-unlock-how]')!;
  const link = $<HTMLAnchorElement>('[data-redeem]')!;
  const note = $('[data-redeem-note]')!;
  if (viaEmail) {
    how.textContent = `Open Artura, tap “I already have an account”, then “Sign in with email” with ${answers.email} and your password. Artura Pro is already there.`;
    link.hidden = true;
    note.textContent = 'Already past the welcome screens? Go to Profile, then Sign in, then “or continue with email”.';
  } else if (answers.account) {
    how.textContent = `Open Artura and choose “Continue with ${name}” with the same account${answers.email ? ` (${answers.email})` : ''}. Artura Pro is already there.`;
    link.hidden = true;
    note.textContent = `Already past the welcome screens? Go to Profile, then Account, then “Continue with ${name}”.`;
  } else if (answers.redeem && os !== 'desktop') {
    how.textContent = 'Once Artura is installed, tap this button on this phone. It opens the app with Artura Pro unlocked.';
    link.href = answers.redeem;
    note.textContent = 'The same button is in your receipt e-mail.';
  } else {
    how.textContent = 'Open your receipt e-mail on the phone where Artura is installed, and tap the button that opens the app. Artura Pro unlocks at once.';
    link.hidden = true;
    note.textContent = answers.email ? `The e-mail was sent to ${answers.email}. Check your spam folder if you can't find it.` : '';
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
