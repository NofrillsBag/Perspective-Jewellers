import { ENGRAVING_PRICE, getProduct, metalLabel } from '@/lib/products';
import { SHIPPING } from '@/lib/policies';
import type { BagItem } from '@/lib/shop';

export type ShippingMethod = 'standard' | 'express';
export type OrderRecord = {
  number: string; date: string; email: string; name: string; shipTo: string; shippingMethod: ShippingMethod; paidWith: string;
  items: { name: string; metal: string; engraving: string; price: number }[];
  subtotal: number; discount: number; shipping: number; tax: number; total: number;
  /** True when the payment was made in Stripe test mode (or not taken at all). Adds a short note to the email. */
  testMode?: boolean;
};
/** A simulated email. Nothing is delivered anywhere: it is saved in this browser and shown in the account page. */
export type MockEmail = { id: string; to: string; subject: string; body: string; date: string; orderNumber: string };

const ORDERS_KEY = 'pj-orders-v2';
const EMAILS_KEY = 'pj-emails';
export const money = (n: number) => `$${n.toFixed(2)}`;

const load = <T,>(key: string): T[] => {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(key) ?? '[]');
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch { return []; }
};
const store = (key: string, list: unknown[]) => {
  try { window.localStorage.setItem(key, JSON.stringify(list.slice(0, 30))); } catch { /* storage can be blocked */ }
};

export const readOrders = (email?: string | null) => load<OrderRecord>(ORDERS_KEY).filter(o => !email || o.email.toLowerCase() === email.toLowerCase());
export const readEmails = (email?: string | null) => load<MockEmail>(EMAILS_KEY).filter(m => !email || m.to.toLowerCase() === email.toLowerCase());

export const bagToLines = (items: BagItem[]) => items.map(i => {
  const p = getProduct(i.productId);
  return { name: p.name, metal: metalLabel[i.metal], engraving: i.engraving.trim(), price: p.price + (i.engraving.trim() ? ENGRAVING_PRICE : 0) };
});

export function buildOrderEmail(order: OrderRecord): MockEmail {
  const lines = order.items.map(i => `  - ${i.name} (${i.metal}${i.engraving ? `, engraved "${i.engraving}"` : ''})  ${money(i.price)}`).join('\n');
  const eta = order.shippingMethod === 'express' ? SHIPPING.express : `Canada ${SHIPPING.canada}, USA ${SHIPPING.usa}, worldwide ${SHIPPING.world}`;
  const body = [
    `Hi ${order.name.split(' ')[0] || 'there'},`,
    '',
    `Thank you for your order ${order.number} from Perspective Jewellers.`,
    ...(order.testMode ? ['This order was placed in test mode: no money was taken and nothing will ship.', ''] : ['']),
    'YOUR ORDER',
    lines,
    '',
    `Subtotal:  ${money(order.subtotal)}`,
    ...(order.discount > 0 ? [`Discount:  -${money(order.discount)}`] : []),
    `Shipping:  ${order.shipping ? money(order.shipping) : 'Free'} (${order.shippingMethod})`,
    `Tax:       ${money(order.tax)}`,
    `Total:     ${money(order.total)}`,
    `Paid with: ${order.paidWith}`,
    '',
    'SHIPPING TO',
    order.shipTo,
    `Estimated delivery after dispatch (we ship within 2 business days): ${eta}.`,
    '',
    'Care tips: take your piece off before water and perfume, and store it in its pouch.',
    'Returns: 30 days, unworn. See our policies page for details.',
    '',
    'With care,',
    'Perspective Jewellers',
  ].join('\n');
  return { id: `${order.number}-email`, to: order.email, subject: `Order ${order.number} confirmed${order.testMode ? ' (test mode)' : ''}`, body, date: order.date, orderNumber: order.number };
}

/** Saves the order and its confirmation email. Returns the email so the page can show it. */
export function saveOrderWithEmail(order: OrderRecord): MockEmail {
  const email = buildOrderEmail(order);
  store(ORDERS_KEY, [order, ...load<OrderRecord>(ORDERS_KEY)]);
  store(EMAILS_KEY, [email, ...load<MockEmail>(EMAILS_KEY)]);
  return email;
}
