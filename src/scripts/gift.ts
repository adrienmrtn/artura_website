// /gift/: one payment for a year of Artura Pro, then the gift code (src/pages/gift.astro).
// The buyer pays as the RevenueCat customer "gift_<code>", so the code itself proves the payment: gift-api/gift-redeem/index.ts
// finds that customer when the code is used on /redeem/. Codes are kept in this browser, never sent by e-mail.

type Config = {
  rcKey: string; rcSandboxKey: string; liveHosts: string[];
  giftOffering: string; giftSample: { price: number; currency: string };
};

const config: Config = JSON.parse(document.body.dataset.config || '{}');
const $ = <T extends HTMLElement = HTMLElement>(sel: string) => document.querySelector<T>(sel)!;
const $$ = <T extends HTMLElement = HTMLElement>(sel: string) => [...document.querySelectorAll<T>(sel)];

/** Product of the gift in RevenueCat Web Billing (also in gift-api/gift-redeem/index.ts). */
const PRODUCT = 'artura_gift_1y';
/** Letters and digits that can't be mistaken for one another. Same list as gift-api/gift-redeem/index.ts. */
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const PENDING_KEY = 'artura.gift.pending';
const GIFTS_KEY = 'artura.gifts';

const read = <T>(key: string, fallback: T): T => { try { return JSON.parse(localStorage.getItem(key) || '') ?? fallback; } catch { return fallback; } };
const write = (key: string, value: unknown) => { try { value === null ? localStorage.removeItem(key) : localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode */ } };

function newCode(): string {
  let code = '';
  while (code.length < 10) {
    for (const b of crypto.getRandomValues(new Uint8Array(16))) {
      // 248 = 8 × 31: keeps every character equally likely.
      if (b < 248 && code.length < 10) code += ALPHABET[b % ALPHABET.length];
    }
  }
  return code;
}
export const pretty = (code: string) => `ARTU-${code.slice(0, 5)}-${code.slice(5)}`;
const pending = (): string | null => read<string | null>(PENDING_KEY, null);
/** The code of the next gift bought here: the customer the price is loaded with is the one who pays. */
let nextCode = pending() ?? newCode();
/** The link the friend opens: the code, and the buyer's first name and note when written. */
function redeemLink(code: string) {
  const q = new URLSearchParams({ code: pretty(code) });
  const from = $<HTMLInputElement>('[data-personal] [data-from]').value.trim();
  const note = $<HTMLTextAreaElement>('[data-personal] [data-msg]').value.trim();
  if (from) q.set('from', from);
  if (note) q.set('msg', note);
  return `${location.origin}/redeem/?${q}`;
}

function view(name: 'offer' | 'done') {
  $$('[data-view]').forEach((v) => (v.hidden = v.dataset.view !== name));
  window.scrollTo(0, 0);
}

// ---------- The offer

type RC = typeof import('@revenuecat/purchases-js');
let rcPackage: import('@revenuecat/purchases-js').Package | null = null;
const live = config.liveHosts.includes(location.hostname);
// ?test: test cards (Stripe sandbox), also on the live site. Such a gift opens only while the function's
// GIFT_ALLOW_SANDBOX=1 is set (see gift-api/README.md), so it can't give Artura Pro for free.
const testCards = new URLSearchParams(location.search).has('test');
const key = live && !testCards ? config.rcKey : config.rcSandboxKey;
// ?preview: the page with the sample price and no payment.
const preview = new URLSearchParams(location.search).has('preview') && !live;

const money = (amount: number, currency: string) => new Intl.NumberFormat(navigator.language, { style: 'currency', currency }).format(amount);
$('[data-price]').textContent = money(config.giftSample.price, config.giftSample.currency);

async function purchasesFor(code: string) {
  const rc: RC = await import('@revenuecat/purchases-js');
  const p = rc.Purchases.isConfigured() ? rc.Purchases.getSharedInstance() : rc.Purchases.configure({ apiKey: key, appUserId: `gift_${code}` });
  if (p.getAppUserId() !== `gift_${code}`) await p.changeUser(`gift_${code}`);
  return { rc, purchases: p };
}

/** The price of the gift from RevenueCat, loaded with a throwaway customer before the visitor taps. */
async function loadPrice() {
  // The price in the visitor's currency comes from RevenueCat; the sample stays hidden meanwhile, so nobody sees
  // euros turn into dollars.
  const price = $('[data-price]').parentElement!;
  if (preview || !key) { price.classList.remove('gf-loading'); return; }
  try {
    const { purchases } = await purchasesFor(nextCode);
    const offerings = await purchases.getOfferings();
    rcPackage = offerings.all[config.giftOffering]?.availablePackages.find((p) => p.webBillingProduct.identifier === PRODUCT) ?? null;
    if (rcPackage) $('[data-price]').textContent = rcPackage.webBillingProduct.currentPrice.formattedPrice;
  } catch (e) {
    console.error(e);
  } finally {
    price.classList.remove('gf-loading');
  }
}


function fail(text: string) {
  const error = $('[data-error]');
  error.textContent = text;
  error.hidden = false;
  error.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

async function buy() {
  $('[data-error]').hidden = true;
  if (!rcPackage) return fail(preview || !key ? 'Preview: the payment is not connected here.' : 'Gifts are not available right now. Please try again in a moment.');
  const button = $<HTMLButtonElement>('[data-buy]');
  button.disabled = true;
  // The code is chosen before paying and kept, so a closed tab after paying doesn't lose it.
  const code = nextCode;
  write(PENDING_KEY, code);
  try {
    const { rc, purchases } = await purchasesFor(code);
    try {
      await purchases.purchase({ rcPackage, selectedLocale: navigator.language, skipSuccessPage: true, metadata: { gift: 'yes' } });
      paid(code);
    } catch (e) {
      if (!(e instanceof rc.PurchasesError && e.errorCode === rc.ErrorCode.UserCancelledError)) {
        console.error(e);
        fail('The payment did not go through. You have not been charged. Please try again.');
      }
    }
  } catch (e) {
    console.error(e);
    fail('The payment could not start. Check your connection and try again.');
  } finally {
    button.disabled = false;
  }
}
$('[data-buy]').addEventListener('click', () => void buy());

// ---------- The gift code

function paid(code: string) {
  const gifts = read<string[]>(GIFTS_KEY, []);
  if (!gifts.includes(code)) write(GIFTS_KEY, [code, ...gifts]);
  write(PENDING_KEY, null);
  nextCode = newCode();
  rcPackage = null;
  showCode(code);
}

let shown = '';
function showCode(code: string) {
  shown = code;
  $('[data-code]').textContent = pretty(code);
  const others = read<string[]>(GIFTS_KEY, []).filter((c) => c !== code);
  const box = $('[data-others]');
  box.hidden = !others.length;
  box.textContent = others.length ? `Your other gift codes from this browser: ${others.map(pretty).join(', ')}` : '';
  $('[data-copied]').hidden = true;
  view('done');
}

const message = (code: string) =>
  `🎁 I'm giving you a year of Artura: a masterpiece a day and its story, in 5 minutes. Open your gift here: ${redeemLink(code)}\n(or go to ${location.host}/redeem and enter the code ${pretty(code)})`;

$('[data-copy]').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(pretty(shown)); $('[data-copied]').hidden = false; } catch { /* the code stays on screen */ }
});
const share = $<HTMLButtonElement>('[data-share]');
const canShare = typeof navigator.share === 'function';
if (!canShare) share.textContent = 'Copy the message';
share.addEventListener('click', async () => {
  if (canShare) {
    try { await navigator.share({ title: 'A gift for you: a year of Artura 🎁', text: message(shown) }); } catch { /* closed */ }
    return;
  }
  try { await navigator.clipboard.writeText(message(shown)); $('[data-copied]').hidden = false; } catch { /* nothing */ }
});
$('[data-print-btn]').addEventListener('click', () => window.print());
// Another gift: a new customer, and its own package.
$('[data-again]').addEventListener('click', () => { listMine(); view('offer'); void loadPrice(); });

/** The offer lists the codes bought in this browser, so the buyer always finds them again here. */
function listMine() {
  const mine = read<string[]>(GIFTS_KEY, []);
  const list = $('[data-mine-list]');
  list.replaceChildren(...mine.map((c) => {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = `?code=${c}`;
    a.textContent = pretty(c);
    a.addEventListener('click', (e) => { e.preventDefault(); showCode(c); });
    li.append(a);
    return li;
  }));
  $('[data-mine]').hidden = !mine.length;
}

// ---------- Start

void (async () => {
  const code = pending();
  // Paid, then the tab closed before the code showed: RevenueCat knows.
  if (code && key && !preview) {
    try {
      const { purchases } = await purchasesFor(code);
      const info = await purchases.getCustomerInfo();
      if (info.nonSubscriptionTransactions.some((t) => t.productIdentifier === PRODUCT)) return paid(code);
    } catch (e) { console.error(e); }
  }
  // ?code=… shows a code bought in this browser again.
  const again = new URLSearchParams(location.search).get('code');
  const mine = read<string[]>(GIFTS_KEY, []);
  if (again && mine.includes(again)) return showCode(again);
  listMine();
})().finally(() => void loadPrice());
