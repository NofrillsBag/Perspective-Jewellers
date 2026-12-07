import { createServerFn } from '@tanstack/react-start';
import { parseOrderEmailInput } from '@/lib/order-email';

/**
 * Sends the real order confirmation email. The handler runs only on the server, so the Gmail app password
 * never reaches the browser. Returns "simulated" (not an error) when Gmail is not configured.
 */
export const sendOrderEmail = createServerFn({ method: 'POST' })
  .inputValidator((data: unknown) => parseOrderEmailInput(data))
  .handler(async ({ data }) => {
    const { sendOrderConfirmation } = await import('./mailer.server');
    return sendOrderConfirmation(data);
  });
