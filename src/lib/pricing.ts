import { EXPRESS_SHIPPING, TAX_RATE } from '@/lib/products';

/** Sample promo codes. Shared by the checkout page and the email server so both always agree. */
export const PROMOS: Record<string, number> = { DEMO10: 0.1, EARTH15: 0.15 };

export type ShippingMethod = 'standard' | 'express';

const round = (n: number) => Math.round(n * 100) / 100;

export function computeTotals(subtotal: number, promo: string | null, shippingMethod: ShippingMethod) {
  const rate = promo ? (PROMOS[promo.trim().toUpperCase()] ?? 0) : 0;
  const discount = round(subtotal * rate);
  const shipping = shippingMethod === 'express' ? EXPRESS_SHIPPING : 0;
  const tax = round((subtotal - discount + shipping) * TAX_RATE);
  return { discount, shipping, tax, total: round(subtotal - discount + shipping + tax) };
}
