// POST gift-redeem (Supabase Edge Function): gives one year of Artura Pro to an account, in exchange for a gift code bought on /gift/.
//
// A gift is paid on /gift/ by a RevenueCat customer named "gift_<code>" (RevenueCat Web Billing, one-time product
// GIFT_PRODUCT). The code is the proof of payment: this function finds that customer, checks it bought the gift and
// that the gift was not used, marks it used, then grants the "premium" entitlement (promotional) to the account for
// one year. The app and /learn/ count promotional Artura Pro like a web purchase.
//
// Deployed as the Edge Function "gift-redeem" of the Supabase project "qg-vik" (Vik Studios), whose secrets we can
// set: REVENUECAT_SECRET_KEY, a RevenueCat v1 secret key of the project "Artura". GIFT_ALLOW_SANDBOX=1 lets test-card
// gifts through, for a test only. The site calls it across origins (FUNNEL.giftApi in src/config.ts); no cookie or
// credential travels, so any origin may call it, as a plain request could.

const RC = 'https://api.revenuecat.com/v1';
const GIFT_PRODUCT = 'artura_gift_1y';
const ENTITLEMENT = 'premium';
const YEAR_MS = 365 * 24 * 3600 * 1000;
/** Letters and digits that can't be mistaken for one another (no 0/O, 1/I/L). Same list as src/scripts/gift.ts. */
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const CODE_LENGTH = 10;

/** The Deno runtime of Supabase Edge Functions (typed here so the site's TypeScript check also reads this file). */
const Deno = (globalThis as unknown as { Deno: { env: { get(name: string): string | undefined }; serve(handler: (req: Request) => Response | Promise<Response>): void } }).Deno;
const env = (name: string) => Deno.env.get(name);

type Subscriber = {
  non_subscriptions?: Record<string, { is_sandbox?: boolean }[]>;
  subscriber_attributes?: Record<string, { value: string } | undefined>;
  entitlements?: Record<string, { expires_date: string | null; product_identifier?: string } | undefined>;
};

const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400' };
const json = (status: number, body: Record<string, unknown>) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...CORS } });

/** "artu-7kq2m-9xd4p", "ARTU 7KQ2M 9XD4P" or "7KQ2M9XD4P" all give "7KQ2M9XD4P"; null if it can't be a code. */
export function normalizeCode(input: unknown): string | null {
  if (typeof input !== 'string') return null;
  let code = input.toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (code.startsWith('ARTU') && code.length === CODE_LENGTH + 4) code = code.slice(4);
  if (code.length !== CODE_LENGTH || [...code].some((c) => !ALPHABET.includes(c))) return null;
  return code;
}

async function rc(path: string, init: RequestInit = {}) {
  const res = await fetch(`${RC}${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${env('REVENUECAT_SECRET_KEY')}`, 'Content-Type': 'application/json', 'X-Platform': 'stripe', ...init.headers },
  });
  if (!res.ok) throw new Error(`RevenueCat ${init.method ?? 'GET'} ${path.split('/')[1]}: ${res.status}`);
  return res.json();
}

const subscriber = async (id: string): Promise<Subscriber> => (await rc(`/subscribers/${encodeURIComponent(id)}`)).subscriber ?? {};
const setAttribute = (id: string, values: Record<string, string | null>) =>
  rc(`/subscribers/${encodeURIComponent(id)}/attributes`, {
    method: 'POST',
    body: JSON.stringify({ attributes: Object.fromEntries(Object.entries(values).map(([k, v]) => [k, { value: v }])) }),
  });

export async function redeem(request: Request): Promise<Response> {
  if (!env('REVENUECAT_SECRET_KEY')) return json(503, { error: 'not_ready' });
  let body: { code?: unknown; userId?: unknown };
  try { body = await request.json(); } catch { return json(400, { error: 'bad_request' }); }
  const code = normalizeCode(body.code);
  const userId = typeof body.userId === 'string' ? body.userId : '';
  if (!code) return json(400, { error: 'invalid_code' });
  // The accounts of the app are Supabase users: their id is a UUID, and it is their RevenueCat customer id.
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(userId)) return json(400, { error: 'bad_account' });

  try {
    const giftId = `gift_${code}`;
    const gift = await subscriber(giftId);
    // Test-card purchases are free: they count only while GIFT_ALLOW_SANDBOX is set, for a test.
    const sandboxOk = env('GIFT_ALLOW_SANDBOX') === '1';
    const paid = (gift.non_subscriptions?.[GIFT_PRODUCT] ?? []).filter((p) => sandboxOk || !p.is_sandbox);
    if (!paid.length) return json(404, { error: 'invalid_code' });

    const usedBy = gift.subscriber_attributes?.gift_redeemed_by?.value;
    if (usedBy && usedBy !== userId) return json(409, { error: 'used' });

    const account = await subscriber(userId);
    const premium = account.entitlements?.[ENTITLEMENT];
    if (usedBy === userId) return json(200, { ok: true, expires: premium?.expires_date ?? null, again: true });
    // Artura Pro already given (another gift) adds up; a store subscription renews on its own and is not counted.
    const current = premium?.product_identifier?.startsWith('rc_promo') ? premium.expires_date : null;

    // Marked used before the grant, so that the same code can't be used twice at once.
    await setAttribute(giftId, { gift_redeemed_by: userId, gift_redeemed_at: new Date().toISOString() });
    const start = Math.max(Date.now(), current ? Date.parse(current) || 0 : 0);
    const end = start + YEAR_MS;
    try {
      await rc(`/subscribers/${encodeURIComponent(userId)}/entitlements/${ENTITLEMENT}/promotional`, {
        method: 'POST',
        body: JSON.stringify({ end_time_ms: end }),
      });
    } catch (e) {
      await setAttribute(giftId, { gift_redeemed_by: null, gift_redeemed_at: null }).catch(() => {});
      throw e;
    }
    await setAttribute(userId, { gift_received_at: new Date().toISOString() }).catch(() => {});
    return json(200, { ok: true, expires: new Date(end).toISOString() });
  } catch (e) {
    console.error(e);
    return json(502, { error: 'server' });
  }
}

Deno.serve((request) => {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
  if (request.method !== 'POST') return json(405, { error: 'method' });
  return redeem(request);
});
