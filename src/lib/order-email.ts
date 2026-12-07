// Order email content: validation of what the browser sends, trusted price calculation, and the HTML template.
// Contains no secrets and does not send anything. Sending lives in mailer.server.ts.
import { ENGRAVING_MAX, ENGRAVING_PRICE, getProduct, metalLabel, products, type Metal, type ProductId } from '@/lib/products';
import { computeTotals, PROMOS, type ShippingMethod } from '@/lib/pricing';
import { SHIPPING } from '@/lib/policies';
import { money, type OrderRecord } from '@/lib/orders';

export type OrderEmailInput = {
  orderNumber: string;
  email: string;
  name: string;
  shipTo: string;
  shipping: ShippingMethod;
  promo: string | null;
  items: { productId: ProductId; metal: Metal; engraving: string }[];
  /** Set by the server after a verified payment. Never read from the browser. */
  paidWith?: string;
  testMode?: boolean;
};
export type EmailResult = { status: 'sent' | 'simulated' | 'failed'; message: string };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// eslint-disable-next-line no-control-regex
const clean = (value: unknown, max: number) => (typeof value === 'string' ? value.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max) : '');

/** Checks everything the browser sends. Prices are never taken from the browser: they are recomputed below. */
export function parseOrderEmailInput(raw: unknown): OrderEmailInput {
  if (!raw || typeof raw !== 'object') throw new Error('Invalid request.');
  const r = raw as Record<string, unknown>;
  const orderNumber = clean(r['orderNumber'], 20);
  if (!/^PJ-\d{6}$/.test(orderNumber)) throw new Error('Invalid order number.');
  const email = clean(r['email'], 254).toLowerCase();
  if (!EMAIL_RE.test(email)) throw new Error('Invalid email address.');
  const name = clean(r['name'], 80);
  if (name.length < 2) throw new Error('Invalid name.');
  const shipping: ShippingMethod = r['shipping'] === 'express' ? 'express' : 'standard';
  const promoRaw = clean(r['promo'], 20).toUpperCase();
  const promo = promoRaw && PROMOS[promoRaw] ? promoRaw : null;
  const list = Array.isArray(r['items']) ? (r['items'] as unknown[]) : [];
  if (list.length === 0 || list.length > 20) throw new Error('Invalid items.');
  const items = list.map(entry => {
    const e = (entry && typeof entry === 'object' ? entry : {}) as Record<string, unknown>;
    const id = clean(e['productId'], 30);
    if (!products.some(p => p.id === id)) throw new Error('Unknown product.');
    const metal: Metal = e['metal'] === 'silver' ? 'silver' : 'gold';
    return { productId: id as ProductId, metal, engraving: clean(e['engraving'], ENGRAVING_MAX) };
  });
  return { orderNumber, email, name, shipTo: clean(r['shipTo'], 240), shipping, promo, items };
}

/** Builds the order from trusted data: product names and prices come from our own catalogue. */
export function buildTrustedOrder(input: OrderEmailInput): OrderRecord {
  const items = input.items.map(i => {
    const p = getProduct(i.productId);
    return { name: p.name, metal: metalLabel[i.metal], engraving: i.engraving, price: p.price + (i.engraving ? ENGRAVING_PRICE : 0) };
  });
  const subtotal = items.reduce((sum, i) => sum + i.price, 0);
  const totals = computeTotals(subtotal, input.promo, input.shipping);
  return {
    number: input.orderNumber, date: new Date().toISOString(), email: input.email, name: input.name, shipTo: input.shipTo,
    shippingMethod: input.shipping, paidWith: input.paidWith ?? 'Card', testMode: input.testMode, items, subtotal, ...totals,
  };
}

const esc = (value: string) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

export function renderOrderHtml(order: OrderRecord, siteUrl: string): string {
  const row = (label: string, value: string, strong = false) => `<tr><td style="padding:4px 0;color:#6b675d;${strong ? 'font-weight:600;color:#2b2a26;' : ''}">${esc(label)}</td><td align="right" style="padding:4px 0;${strong ? 'font-weight:600;' : ''}">${esc(value)}</td></tr>`;
  const items = order.items.map(i => `<tr><td style="padding:10px 0;border-bottom:1px solid #e7e0d3;">${esc(i.name)}<br><span style="color:#6b675d;font-size:12px;">${esc(i.metal)}${i.engraving ? ` · engraved “${esc(i.engraving)}”` : ''}</span></td><td align="right" style="padding:10px 0;border-bottom:1px solid #e7e0d3;">${esc(money(i.price))}</td></tr>`).join('');
  const eta = order.shippingMethod === 'express' ? SHIPPING.express : `Canada ${SHIPPING.canada}, USA ${SHIPPING.usa}, worldwide ${SHIPPING.world}`;
  return `<!doctype html><html><body style="margin:0;background:#f6f1e9;font-family:Georgia,'Times New Roman',serif;color:#2b2a26;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:28px 12px;">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#ffffff;border:1px solid #e7e0d3;">
<tr><td style="padding:28px 32px 8px;text-align:center;"><div style="font-size:22px;letter-spacing:2px;">perspective</div><div style="font-size:11px;letter-spacing:4px;color:#6b675d;">JEWELLERS</div></td></tr>
<tr><td style="padding:16px 32px 0;font-size:15px;line-height:1.7;">Hi ${esc(order.name.split(' ')[0] || 'there')},<br>Thank you for your order <strong>${esc(order.number)}</strong>.</td></tr>
${order.testMode ? `<tr><td style="padding:12px 32px 0;"><div style="background:#f6f1e9;padding:10px 14px;font-size:12.5px;line-height:1.6;color:#4d4a42;">This order was placed in test mode: no money was taken and nothing will ship.</div></td></tr>` : ''}
<tr><td style="padding:16px 32px 0;font-size:14px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${items}</table></td></tr>
<tr><td style="padding:12px 32px 0;font-size:14px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">
${row('Subtotal', money(order.subtotal))}${order.discount > 0 ? row('Discount', `-${money(order.discount)}`) : ''}${row(`Shipping (${order.shippingMethod})`, order.shipping ? money(order.shipping) : 'Free')}${row('Tax', money(order.tax))}${row('Total', money(order.total), true)}${row('Paid with', order.paidWith)}
</table></td></tr>
<tr><td style="padding:18px 32px 0;font-size:13px;line-height:1.7;"><strong>Shipping to</strong><br>${esc(order.shipTo)}<br><span style="color:#6b675d;">We ship within 2 business days. Estimated delivery after dispatch: ${esc(eta)}.</span></td></tr>
<tr><td style="padding:18px 32px 0;font-size:13px;line-height:1.7;color:#4d4a42;"><strong>Care tip:</strong> take your piece off before water and perfume and store it in its pouch.<br><strong>Returns:</strong> 30 days for unworn pieces. <a href="${esc(siteUrl)}/policies#returns" style="color:#5b6b3a;">Read our policies</a></td></tr>
<tr><td style="padding:24px 32px 28px;font-size:11px;color:#8a857a;text-align:center;">Perspective Jewellers · concept storefront</td></tr>
</table></td></tr></table></body></html>`;
}


/** Input for starting a payment: the order details plus the page address, so Stripe can send the shopper back. */
export function parseCheckoutInput(raw: unknown): OrderEmailInput & { origin: string } {
  const base = parseOrderEmailInput(raw);
  const origin = typeof (raw as { origin?: unknown }).origin === 'string' ? (raw as { origin: string }).origin.slice(0, 200) : '';
  return { ...base, promo: null, origin };
}
