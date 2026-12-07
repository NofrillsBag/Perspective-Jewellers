import { createServerFn } from '@tanstack/react-start';
import { parseCheckoutInput } from '@/lib/order-email';

/** Creates a Stripe Checkout session and returns its URL. The secret key stays on the server. */
export const createCheckoutSession = createServerFn({ method: 'POST' })
  .inputValidator((data: unknown) => parseCheckoutInput(data))
  .handler(async ({ data }) => {
    const { startCheckout } = await import('./stripe.server');
    return startCheckout(data);
  });

/** After Stripe sends the shopper back: verifies the payment, then sends the confirmation email once. */
export const confirmCheckout = createServerFn({ method: 'POST' })
  .inputValidator((data: unknown) => {
    const id = (data as { sessionId?: unknown } | null)?.sessionId;
    if (typeof id !== 'string' || !/^cs_(test|live)_[A-Za-z0-9_]{10,200}$/.test(id)) throw new Error('Invalid payment reference.');
    return { sessionId: id };
  })
  .handler(async ({ data }) => {
    const { confirmPayment } = await import('./stripe.server');
    return confirmPayment(data.sessionId);
  });
