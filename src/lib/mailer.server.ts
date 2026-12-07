// Server only. Sends the order confirmation through Gmail (SMTP). Never import this from browser code:
// it is loaded with a dynamic import inside the server function in mailer.functions.ts.
import nodemailer from 'nodemailer';
import { buildOrderEmail } from '@/lib/orders';
import { buildTrustedOrder, renderOrderHtml, type EmailResult, type OrderEmailInput } from '@/lib/order-email';

// Best-effort rate limit per recipient. Memory is per server instance, so this resets on restart.
const hits = new Map<string, number[]>();
function tooMany(key: string, max = 3, windowMs = 10 * 60 * 1000) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter(t => now - t < windowMs);
  if (recent.length >= max) { hits.set(key, recent); return true; }
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) hits.clear();
  return false;
}

export async function sendOrderConfirmation(input: OrderEmailInput): Promise<EmailResult> {
  const user = process.env['GMAIL_USER']?.trim();
  // Google shows app passwords with spaces; they must be removed.
  const pass = process.env['GMAIL_APP_PASSWORD']?.replace(/\s/g, '');
  if (!user || !pass) return { status: 'simulated', message: 'Email sending is not configured on this server yet.' };
  if (tooMany(input.email)) return { status: 'failed', message: 'Too many emails requested for this address. Please try again in a few minutes.' };

  const order = buildTrustedOrder(input);
  const siteUrl = (process.env['SITE_URL'] ?? 'https://perspective-jewellers.vercel.app').replace(/\/$/, '');
  const { subject, body } = buildOrderEmail(order);
  const fromName = (process.env['EMAIL_FROM_NAME'] ?? 'Perspective Jewellers').replace(/["<>\r\n]/g, '');

  try {
    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com', port: 465, secure: true, auth: { user, pass },
      connectionTimeout: 10_000, greetingTimeout: 10_000, socketTimeout: 15_000,
    });
    await transporter.sendMail({
      from: `"${fromName}" <${user}>`,
      to: order.email,
      replyTo: process.env['EMAIL_REPLY_TO'] || user,
      subject,
      text: body,
      html: renderOrderHtml(order, siteUrl),
    });
    return { status: 'sent', message: `Confirmation email sent to ${order.email}.` };
  } catch (error) {
    console.error('Gmail send failed', error);
    const code = (error as { code?: string } | null)?.code;
    return { status: 'failed', message: code === 'EAUTH' ? 'Gmail rejected the login. Check GMAIL_USER and the app password.' : 'Could not send the email.' };
  }
}
