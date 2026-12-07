// Server only. Talks to Stripe with the secret key. Loaded with dynamic imports from stripe.functions.ts,
// so neither this file nor the key ever reaches the browser.
import { ENGRAVING_PRICE, TAX_RATE, getProduct, metalLabel } from '@/lib/products';
import { buildTrustedOrder, parseOrderEmailInput, type OrderEmailInput } from '@/lib/order-email';
import type { OrderRecord } from '@/lib/orders';

const API = 'https://api.stripe.com/v1';
const CURRENCY = 'cad';
const SESSION_ID = /^cs_(test|live)_[A-Za-z0-9_]{10,200}$/;

type Param = string | number | boolean | null | undefined | Param[] | { [key: string]: Param };
type StripeSession = { id: string; url: string | null; payment_status: string; livemode: boolean; amount_total: number | null; created: number; metadata: Record<string, string> | null };

/** Stripe wants form fields like line_items[0][price_data][currency]=cad. */
function flatten(value: Param, prefix: string, out: [string, string][]) {
  if (value === undefined || value === null) return;
  if (Array.isArray(value)) value.forEach((v, i) => flatten(v, `${prefix}[${i}]`, out));
  else if (typeof value === 'object') for (const [k, v] of Object.entries(value)) flatten(v, prefix ? `${prefix}[${k}]` : k, out);
  else out.push([prefix, String(value)]);
}

async function stripeRequest<T>(method: 'GET' | 'POST', path: string, params?: Record<string, Param>): Promise<T> {
  const key = process.env['STRIPE_SECRET_KEY'];
  if (!key) throw new Error('STRIPE_NOT_CONFIGURED');
  const pairs: [string, string][] = [];
  if (params) flatten(params, '', pairs);
  const res = await fetch(`${API}${path}`, {
    method,
    headers: { Authorization: `Bearer ${key}`, ...(method === 'POST' ? { 'Content-Type': 'application/x-www-form-urlencoded' } : {}) },
    body: method === 'POST' ? new URLSearchParams(pairs).toString() : undefined,
  });
  const json = (await res.json().catch(() => null)) as (T & { error?: { message?: string } }) | null;
  if (!res.ok || !json) throw new Error(json?.error?.message ?? `Stripe request failed (${res.status})`);
  return json;
}

const cents = (n: number) => Math.round(n * 100);

/** Only trust the browser's own origin for local development or the configured site address. */
function baseUrl(origin: string) {
  const configured = process.env['SITE_URL']?.replace(/\/$/, '');
  try {
    const o = new URL(origin);
    const local = o.hostname === 'localhost' || o.hostname === '127.0.0.1';
    const same = configured ? new URL(configured).host === o.host : false;
    if (local || same) return o.origin;
  } catch { /* fall through */ }
  return configured ?? 'http://localhost:5173';
}

export type StartResult = { status: 'ok'; url: string } | { status: 'not_configured' } | { status: 'error'; message: string };

/** Creates a hosted Stripe Checkout page. Prices come from our catalogue, never from the browser. */
export async function startCheckout(input: OrderEmailInput & { origin: string }): Promise<StartResult> {
  if (!process.env['STRIPE_SECRET_KEY']) return { status: 'not_configured' };
  try {
    const order = buildTrustedOrder({ ...input, promo: null });
    const lineItem = (name: string, amount: number, description?: string): Param => ({
      quantity: 1,
      price_data: { currency: CURRENCY, unit_amount: cents(amount), product_data: { name, ...(description ? { description } : {}) } },
    });
    const lines: Param[] = [];
    for (const item of input.items) {
      const p = getProduct(item.productId);
      lines.push(lineItem(p.name, p.price, `${metalLabel[item.metal]} finish · ${p.material}`));
      if (item.engraving) lines.push(lineItem(`Engraving for ${p.name}`, ENGRAVING_PRICE, `“${item.engraving}”`));
    }
    if (order.shipping > 0) lines.push(lineItem('Express shipping', order.shipping));
    if (order.tax > 0) lines.push(lineItem(`Estimated tax (${Math.round(TAX_RATE * 100)}% HST)`, order.tax));

    // Stripe metadata values are limited to 500 characters, so the item list is split into chunks.
    const itemsJson = JSON.stringify(input.items.map(i => [i.productId, i.metal, i.engraving]));
    const metadata: Record<string, string> = { order_number: order.number, email: order.email, name: order.name, ship_to: order.shipTo, shipping: order.shippingMethod };
    itemsJson.match(/.{1,450}/g)?.forEach((chunk, i) => { metadata[`items_${i}`] = chunk; });

    const base = baseUrl(input.origin);
    const session = await stripeRequest<StripeSession>('POST', '/checkout/sessions', {
      mode: 'payment',
      customer_email: order.email,
      client_reference_id: order.number,
      line_items: lines,
      success_url: `${base}/checkout?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${base}/checkout?canceled=1`,
      metadata,
      payment_intent_data: { description: `Perspective Jewellers order ${order.number}`, metadata: { order_number: order.number } },
    });
    if (!session.url) throw new Error('Stripe returned no checkout URL.');
    return { status: 'ok', url: session.url };
  } catch (error) {
    console.error('Stripe checkout failed', error);
    return { status: 'error', message: 'We could not start the payment. Please try again in a moment.' };
  }
}

export type ConfirmResult =
  | { status: 'paid'; order: OrderRecord; email: 'sent' | 'simulated' | 'failed' }
  | { status: 'unpaid' }
  | { status: 'not_configured' }
  | { status: 'error'; message: string };

function inputFromSession(session: StripeSession): OrderEmailInput {
  const m = session.metadata ?? {};
  let itemsJson = '';
  for (let i = 0; m[`items_${i}`] !== undefined; i++) itemsJson += m[`items_${i}`];
  const parsed: unknown = JSON.parse(itemsJson);
  const items = (Array.isArray(parsed) ? parsed : []).map((row: unknown) => {
    const [productId, metal, engraving] = Array.isArray(row) ? row : [];
    return { productId, metal, engraving };
  });
  const clean = parseOrderEmailInput({ orderNumber: m['order_number'], email: m['email'], name: m['name'], shipTo: m['ship_to'], shipping: m['shipping'], promo: null, items });
  return { ...clean, paidWith: 'Card (Stripe)', testMode: !session.livemode };
}

/** Checks with Stripe that the session is really paid, builds the order from it, and sends the email once. */
export async function confirmPayment(sessionId: string): Promise<ConfirmResult> {
  if (!process.env['STRIPE_SECRET_KEY']) return { status: 'not_configured' };
  if (!SESSION_ID.test(sessionId)) return { status: 'error', message: 'Invalid payment reference.' };
  try {
    const session = await stripeRequest<StripeSession>('GET', `/checkout/sessions/${sessionId}`);
    if (session.payment_status !== 'paid') return { status: 'unpaid' };

    const input = inputFromSession(session);
    const order: OrderRecord = { ...buildTrustedOrder(input), date: new Date(session.created * 1000).toISOString() };
    if (typeof session.amount_total === 'number') order.total = session.amount_total / 100;

    let email: 'sent' | 'simulated' | 'failed';
    if (session.metadata?.['email_sent'] === '1') email = 'sent';
    else {
      try {
        // Loaded only when needed, so a problem with the email library can never block taking a payment.
        const { sendOrderConfirmation } = await import('@/lib/mailer.server');
        email = (await sendOrderConfirmation(input)).status;
      } catch (error) {
        console.error('Email step failed', error);
        email = 'failed';
      }
      // Remember on the Stripe session that the email went out, so refreshing the page never sends it twice.
      if (email === 'sent') await stripeRequest('POST', `/checkout/sessions/${sessionId}`, { metadata: { email_sent: '1' } }).catch(() => undefined);
    }
    return { status: 'paid', order, email };
  } catch (error) {
    console.error('Stripe confirm failed', error);
    return { status: 'error', message: 'We could not confirm your payment right now.' };
  }
}
