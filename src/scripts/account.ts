// Sign-in with the account of the app (Apple or Google, through the app's Supabase project, by id token), and the
// RevenueCat customer of this browser. Shared by the paid path (/start/) and the web lessons (/learn/).

export type AccountConfig = {
  rcKey: string;
  rcSandboxKey: string;
  liveHosts: string[];
  supabaseUrl: string;
  supabaseKey: string;
  googleClientId: string;
  appleServicesId: string;
  /** Page Apple sends the visitor back to; registered on the Services ID. */
  appleReturn: string;
};
export type Provider = 'apple' | 'google';
/** Who this browser is, for RevenueCat: the account id once signed in, or the id of an anonymous purchase. */
export type WebUser = { id: string; account?: Provider; email?: string };

const USER_KEY = 'artura.web.user';

export function savedUser(): WebUser | null {
  try { return JSON.parse(localStorage.getItem(USER_KEY) || 'null'); } catch { return null; }
}
export function saveUser(user: WebUser | null) {
  try { user ? localStorage.setItem(USER_KEY, JSON.stringify(user)) : localStorage.removeItem(USER_KEY); } catch { /* private mode */ }
}

export const platform = (): 'ios' | 'android' | 'desktop' => {
  const ua = navigator.userAgent;
  if (/android/i.test(ua)) return 'android';
  if (/iphone|ipad|ipod/i.test(ua) || (/macintosh/i.test(ua) && navigator.maxTouchPoints > 1)) return 'ios';
  return 'desktop';
};

/** The production key on the production domain only: previews and localhost pay with test cards. */
export const rcKey = (c: AccountConfig) => (c.liveHosts.includes(location.hostname) ? c.rcKey : c.rcSandboxKey);

export function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) return resolve();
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

/** Trades the provider's id token for the app's Supabase account. */
async function exchange(c: AccountConfig, provider: Provider, idToken: string, nonce: string): Promise<WebUser> {
  const res = await fetch(`${c.supabaseUrl}/auth/v1/token?grant_type=id_token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', apikey: c.supabaseKey, Authorization: `Bearer ${c.supabaseKey}` },
    body: JSON.stringify({ provider, id_token: idToken, nonce }),
  });
  const json = res.ok ? await res.json() : null;
  const id: string | undefined = json?.user?.id;
  if (!id) throw new Error(`Sign-in refused (${res.status})`);
  return { id, account: provider, email: json.user.email || undefined };
}

export const signInReady = (c: AccountConfig) => !!(c.supabaseUrl && c.supabaseKey);

type AppleAuth = { auth: { init(o: object): void; signIn(): Promise<{ authorization: { id_token: string } }> } };
let applePrep: Promise<{ raw: string; hashed: string }> | null = null;
let appleNonce: { raw: string; hashed: string } | null = null;

/**
 * Loads Apple's script and sets it up ahead of the tap. Safari only opens Apple's window when it opens straight
 * from the tap: loading the script or hashing the nonce after it made Safari block the window.
 */
export function prepareApple(c: AccountConfig): Promise<{ raw: string; hashed: string }> {
  applePrep ??= (async () => {
    const w = window as unknown as { AppleID?: AppleAuth };
    if (!w.AppleID) await loadScript('https://appleid.cdn-apple.com/appleauth/static/jsapi/appleid/1/en_US/appleid.auth.js');
    const nonce = await makeNonce();
    w.AppleID!.auth.init({ clientId: c.appleServicesId, scope: 'email', redirectURI: c.appleReturn, usePopup: true, nonce: nonce.hashed });
    appleNonce = nonce;
    return nonce;
  })();
  applePrep.catch(() => { applePrep = null; });
  return applePrep;
}

/** Signs in with Apple in a popup. Resolves null when the visitor closes the window. Call [prepareApple] first. */
export async function signInWithApple(c: AccountConfig): Promise<WebUser | null> {
  const w = window as unknown as { AppleID?: AppleAuth };
  // Ready: the window opens now, within the tap. Not ready yet (slow network): set up, then try.
  const nonce = appleNonce && w.AppleID ? appleNonce : await prepareApple(c);
  try {
    const result = await w.AppleID!.auth.signIn();
    return await exchange(c, 'apple', result.authorization.id_token, nonce.raw);
  } catch (e) {
    const code = (e as { error?: string })?.error;
    if (code === 'popup_closed_by_user' || code === 'user_cancelled_authorize') return null;
    throw e;
  }
}

/** Draws Google's own button in `el`; `onUser` runs once the visitor has chosen an account. */
export async function renderGoogle(c: AccountConfig, el: HTMLElement, onUser: (u: WebUser) => void, onError: (e: unknown) => void) {
  type Gsi = { accounts: { id: { initialize(o: object): void; renderButton(el: HTMLElement, o: object): void } } };
  await loadScript('https://accounts.google.com/gsi/client');
  const nonce = await makeNonce();
  const g = (window as unknown as { google: Gsi }).google.accounts.id;
  g.initialize({
    client_id: c.googleClientId,
    nonce: nonce.hashed,
    callback: (r: { credential: string }) => exchange(c, 'google', r.credential, nonce.raw).then(onUser, onError),
  });
  g.renderButton(el, { type: 'standard', theme: 'outline', size: 'large', shape: 'pill', text: 'continue_with', logo_alignment: 'center', locale: 'en', width: Math.min(400, el.clientWidth || 320) });
}

/**
 * The browser built into Instagram, Facebook, Messenger or TikTok, where ads open the site. Google refuses to sign in
 * there and Apple's window often fails: those visitors continue with their e-mail.
 */
export const inAppBrowser = () => /FBAN|FBAV|FB_IAB|FBIOS|Instagram|Messenger|BytedanceWebview|musical_ly|TikTok/i.test(navigator.userAgent);

/**
 * Which buttons to offer. The Android app signs in with Google only, so an Android visitor is not offered Apple:
 * an Apple account bought here could not be found by the app on their phone.
 */
export function providers(c: AccountConfig, preview = false): { apple: boolean; google: boolean } {
  const ready = signInReady(c);
  return {
    apple: (preview || (ready && !!c.appleServicesId)) && platform() !== 'android',
    google: preview || (ready && !!c.googleClientId),
  };
}

/** Is Artura Pro active for this RevenueCat customer? Also gives the link that manages a web subscription. */
export async function proStatus(c: AccountConfig, userId: string): Promise<{ pro: boolean; manage: string | null; web: boolean }> {
  const { Purchases } = await import('@revenuecat/purchases-js');
  const purchases = Purchases.isConfigured()
    ? Purchases.getSharedInstance()
    : Purchases.configure({ apiKey: rcKey(c), appUserId: userId });
  if (purchases.getAppUserId() !== userId) await purchases.changeUser(userId);
  const info = await purchases.getCustomerInfo();
  const premium = info.entitlements.active['premium'];
  return { pro: !!premium, manage: info.managementURL, web: !!premium && ['rc_billing', 'stripe', 'paddle'].includes(String(premium.store)) };
}
