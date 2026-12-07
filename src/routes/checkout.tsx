import { createFileRoute, Link } from '@tanstack/react-router';
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, Lock, Mail, ShoppingBag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SiteShell } from '@/components/site-shell';
import { ENGRAVING_PRICE, EXPRESS_SHIPPING, TAX_RATE, getProduct, metalLabel } from '@/lib/products';
import { useShop } from '@/lib/shop';
import { SHIPPING } from '@/lib/policies';
import { computeTotals, PROMOS } from '@/lib/pricing';
import { sendOrderEmail } from '@/lib/mailer.functions';
import { AddressMap } from '@/components/address-map';
import { bagToLines, money, saveOrderWithEmail, type MockEmail, type OrderRecord } from '@/lib/orders';
import { productDescriptions } from '@/lib/viewer-accessibility';

export const Route = createFileRoute('/checkout')({
  head: () => ({ meta: [
    { title: 'Checkout — Perspective Jewellers' },
    { name: 'description', content: 'Demo checkout for the Perspective Jewellers concept storefront. No real payment is taken.' },
    { property: 'og:title', content: 'Checkout — Perspective Jewellers' },
    { name: 'robots', content: 'noindex' },
  ] }),
  component: Checkout,
});

type Fields = {
  email: string; name: string; address: string; city: string; region: string; postal: string; country: string;
  card: string; expiry: string; cvc: string;
};
type Errors = Partial<Record<keyof Fields, string>>;
type Shipping = 'standard' | 'express';

const empty: Fields = { email: '', name: '', address: '', city: '', region: '', postal: '', country: 'Canada', card: '', expiry: '', cvc: '' };
type EmailStatus = 'sending' | 'sent' | 'simulated' | 'failed';

/** Test mode: every field only has to be filled in. Whatever is typed is accepted, and payment details are never checked. */
function validate(f: Fields): Errors {
  const e: Errors = {};
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) e.email = 'Enter a valid email address.';
  if (!f.name.trim()) e.name = 'Enter your name.';
  if (!f.address.trim()) e.address = 'Enter your street address.';
  if (!f.city.trim()) e.city = 'Enter your city.';
  if (!f.region.trim()) e.region = 'Enter your province or state.';
  if (!f.postal.trim()) e.postal = 'Enter your postal or ZIP code.';
  if (!f.country.trim()) e.country = 'Enter your country.';
  return e;
}

function Field({ id, label, error, children }: { id: string; label: string; error: string | undefined; children: React.ReactNode }) {
  return <div className="field"><label htmlFor={id}>{label}</label>{children}{error && <p id={`${id}-error`} className="field-error" role="alert">{error}</p>}</div>;
}

function Checkout() {
  const { bag, subtotal, itemPrice, clearBag, user, email: accountEmail, setBagOpen } = useShop();
  const [fields, setFields] = useState<Fields>(empty);
  const [errors, setErrors] = useState<Errors>({});
  const [shipping, setShipping] = useState<Shipping>('standard');
  const [promoInput, setPromoInput] = useState('');
  const [promo, setPromo] = useState<string | null>(null);
  const [promoMsg, setPromoMsg] = useState('');
  const [processing, setProcessing] = useState(false);
  const [order, setOrder] = useState<OrderRecord | null>(null);
  const [sentEmail, setSentEmail] = useState<MockEmail | null>(null);
  const [mapSignal, setMapSignal] = useState(0);
  const [emailStatus, setEmailStatus] = useState<EmailStatus>('sending');
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  // Pre-fill the name from the demo login (only if the field is still empty).
  useEffect(() => { if (user) setFields(prev => prev.name ? prev : { ...prev, name: user }); }, [user]);
  // Pre-fill the email from the login so the confirmation goes to the account.
  useEffect(() => { if (accountEmail) setFields(prev => prev.email ? prev : { ...prev, email: accountEmail }); }, [accountEmail]);

  const { discount, shipping: shippingCost, tax, total } = computeTotals(subtotal, promo, shipping);

  const applyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    if (PROMOS[code]) { setPromo(code); setPromoMsg(`${code} applied: ${Math.round((PROMOS[code] ?? 0) * 100)}% off.`); }
    else { setPromo(null); setPromoMsg('That code is not valid. Try DEMO10.'); }
  };
  const set = (key: keyof Fields) => (value: string) => { setFields(prev => ({ ...prev, [key]: value })); if (errors[key]) setErrors(prev => ({ ...prev, [key]: undefined })); };
  const bind = (key: keyof Fields) => ({
    id: `co-${key}`,
    className: 'field-input',
    value: fields[key],
    'aria-invalid': !!errors[key],
    'aria-describedby': errors[key] ? `co-${key}-error` : undefined,
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => set(key)(e.target.value),
  });

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (processing || bag.length === 0) return;
    const found = validate(fields);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) { document.getElementById(`co-${first}`)?.focus(); return; }
    setProcessing(true);
    timer.current = window.setTimeout(() => {
      // Test gateway: every payment succeeds, whatever was typed in the card fields.
      const placed: OrderRecord = {
        number: `PJ-${Math.floor(100000 + Math.random() * 900000)}`,
        date: new Date().toISOString(),
        email: fields.email.trim().toLowerCase(),
        name: fields.name.trim(),
        shipTo: `${fields.address.trim()}, ${fields.city.trim()}, ${fields.region.trim()} ${fields.postal.trim()}, ${fields.country.trim()}`,
        shippingMethod: shipping,
        paidWith: 'Test payment',
        items: bagToLines(bag),
        subtotal, discount, shipping: shippingCost, tax, total,
      };
      setSentEmail(saveOrderWithEmail(placed));
      setOrder(placed);
      // Ask the server to send the real email. It recomputes prices itself, so only ids and choices are sent.
      setEmailStatus('sending');
      sendOrderEmail({ data: { orderNumber: placed.number, email: placed.email, name: placed.name, shipTo: placed.shipTo, shipping, promo, items: bag.map(i => ({ productId: i.productId, metal: i.metal, engraving: i.engraving })) } })
        .then(result => setEmailStatus(result.status))
        .catch(() => setEmailStatus('failed'));
      clearBag();
      setFields(prev => ({ ...prev, card: '', expiry: '', cvc: '' }));
      setProcessing(false);
      window.scrollTo({ top: 0 });
    }, 1200);
  };

  if (order) {
    return (
      <SiteShell>
        <main className="section checkout-page">
          <div className="confirmation">
            <CheckCircle2 className="confirmation-icon" strokeWidth={1.2} />
            <div className="eyebrow text-primary">Order placed (demo)</div>
            <h1 className="page-title">Thank you{user ? `, ${user}` : ''}.</h1>
            <p className="lead">Order <strong>{order.number}</strong> is confirmed. This was a test payment, so nothing was charged and nothing will ship.</p>
            <p className="email-status" role="status">{emailStatus === 'sending' ? 'Sending your confirmation email…' : emailStatus === 'sent' ? <>We emailed a confirmation to <strong>{order.email}</strong>. Check your inbox and spam folder.</> : emailStatus === 'simulated' ? 'Email sending is not switched on for this site yet, so the email below is a preview only.' : 'We could not send the email, but your order is saved. A copy is below and in your account.'}</p>
            <div className="summary-card">
              {order.items.map((item, n) => <div className="summary-row" key={`${item.name}-${n}`}><span>{item.name} · {item.metal}{item.engraving ? ` · engraved “${item.engraving}”` : ''}</span><span>{money(item.price)}</span></div>)}
              {order.discount > 0 && <div className="summary-row muted"><span>Discount</span><span>-{money(order.discount)}</span></div>}
              <div className="summary-row muted"><span>Shipping ({order.shippingMethod})</span><span>{order.shipping ? money(order.shipping) : 'Free'}</span></div>
              <div className="summary-row muted"><span>Estimated tax</span><span>{money(order.tax)}</span></div>
              <div className="summary-row total"><span>Total</span><span>{money(order.total)}</span></div>
              <div className="summary-row muted"><span>Paid with</span><span>{order.paidWith}</span></div>
            </div>
            {sentEmail && <div className="email-preview">
              <div className="email-preview-head"><Mail size={15} /><strong>{emailStatus === 'sent' ? 'Copy of the email we sent' : 'Email preview'}</strong>{emailStatus !== 'sent' && <span>(not delivered. Saved in this browser)</span>}</div>
              <dl><dt>To</dt><dd>{sentEmail.to}</dd><dt>Subject</dt><dd>{sentEmail.subject}</dd></dl>
              <pre className="email-body">{sentEmail.body}</pre>
            </div>}
            <p className="muted-note">Your order is saved. {accountEmail ? 'You can find it any time under Account, in your previous orders.' : <>Log in with <strong>{order.email}</strong> to see it under your previous orders.</>}</p>
            <div className="bag-actions">
              <Button variant="editorial" asChild><Link to="/account">View in my account <ArrowRight /></Link></Button>
              <Button variant="editorialOutline" asChild><Link to="/catalogue">Keep shopping</Link></Button>
            </div>
          </div>
        </main>
      </SiteShell>
    );
  }

  if (bag.length === 0) {
    return (
      <SiteShell>
        <main className="section checkout-page">
          <div className="confirmation">
            <ShoppingBag className="confirmation-icon" strokeWidth={1.2} />
            <h1 className="page-title">Your bag is empty.</h1>
            <p className="lead">Add a piece to your bag and it will appear here.</p>
            <Button variant="editorial" asChild><Link to="/" hash="collection">Explore the collection <ArrowRight /></Link></Button>
          </div>
        </main>
      </SiteShell>
    );
  }

  return (
    <SiteShell>
      <main className="section checkout-page">
        <div className="eyebrow text-primary">Secure checkout (demo)</div>
        <h1 className="page-title">Almost yours.</h1>
        <p className="demo-banner"><Lock size={14} /> Test mode: any card details work and nothing is charged. Please do not enter a real card number.</p>
        <div className="checkout-grid">
          <form onSubmit={submit} noValidate className="checkout-form" aria-label="Checkout form">
            <fieldset>
              <legend>Contact</legend>
              {user ? <p className="muted-note">Checking out as {user}. Your confirmation email goes to the address below.</p> : <p className="muted-note">We send your confirmation email to this address. <Link className="text-link" to="/login">Log in</Link> to see it in your account.</p>}
              <Field id="co-email" label="Email" error={errors.email}><input {...bind('email')} type="email" autoComplete="email" /></Field>
            </fieldset>
            <fieldset>
              <legend>Delivery</legend>
              <Field id="co-name" label="Full name" error={errors.name}><input {...bind('name')} autoComplete="name" /></Field>
              <Field id="co-address" label="Address" error={errors.address}><input {...bind('address')} autoComplete="street-address" /></Field>
              <div className="field-row">
                <Field id="co-city" label="City" error={errors.city}><input {...bind('city')} autoComplete="address-level2" /></Field>
                <Field id="co-region" label="Province / State" error={errors.region}><input {...bind('region')} autoComplete="address-level1" /></Field>
              </div>
              <div className="field-row">
                <Field id="co-postal" label="Postal / ZIP code" error={errors.postal}><input {...bind('postal')} autoComplete="postal-code" onBlur={() => setMapSignal(n => n + 1)} /></Field>
                <Field id="co-country" label="Country" error={errors.country}><input {...bind('country')} autoComplete="country-name" /></Field>
              </div>
              <AddressMap query={[fields.address, fields.city, fields.region, fields.postal, fields.country].map(v => v.trim()).filter(Boolean).join(', ')} signal={mapSignal} />
              <div className="shipping-options" role="radiogroup" aria-label="Shipping method">
                <label className={shipping === 'standard' ? 'selected' : undefined}><input type="radio" name="shipping" checked={shipping === 'standard'} onChange={() => setShipping('standard')} /><span>Standard, Canada {SHIPPING.canada}</span><strong>Free</strong></label>
                <label className={shipping === 'express' ? 'selected' : undefined}><input type="radio" name="shipping" checked={shipping === 'express'} onChange={() => setShipping('express')} /><span>Express, {SHIPPING.express}</span><strong>{money(EXPRESS_SHIPPING)}</strong></label>
              </div>
            </fieldset>
            <fieldset>
              <legend>Payment (test mode)</legend>
              <p className="muted-note">Like a Shopify test payment: type anything, or leave the card fields empty. Every payment is approved.</p>
              <Field id="co-card" label="Card number (optional)" error={undefined}>
                <input {...bind('card')} inputMode="numeric" autoComplete="off" placeholder="Any number, e.g. 1" maxLength={23} />
              </Field>
              <div className="field-row">
                <Field id="co-expiry" label="Expiry (optional)" error={undefined}><input {...bind('expiry')} autoComplete="off" placeholder="Any date" maxLength={7} /></Field>
                <Field id="co-cvc" label="CVC (optional)" error={undefined}><input {...bind('cvc')} autoComplete="off" placeholder="Any code" maxLength={4} /></Field>
              </div>
              <div className="promo-row">
                <input className="field-input" aria-label="Promo code" placeholder="Promo code (try DEMO10)" value={promoInput} onChange={e => setPromoInput(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); applyPromo(); } }} />
                <Button type="button" variant="editorialOutline" onClick={applyPromo}>Apply</Button>
              </div>
              {promoMsg && <p className="muted-note" role="status">{promoMsg}</p>}
            </fieldset>
            <Button type="submit" variant="editorial" className="place-order" disabled={processing}>{processing ? 'Processing…' : `Place order · ${money(total)}`}</Button>
          </form>

          <aside className="summary-card" aria-label="Order summary">
            <h2>Order summary</h2>
            {bag.map(item => {
              const p = getProduct(item.productId);
              return (
                <div className="summary-item" key={item.uid}>
                  <img src={p.image} alt={productDescriptions[p.id]} />
                  <div><h3>{p.name}</h3><p>{metalLabel[item.metal]} finish</p>{item.engraving && <p>Engraving: “{item.engraving}” (+${ENGRAVING_PRICE})</p>}</div>
                  <span>{money(itemPrice(item))}</span>
                </div>
              );
            })}
            <div className="summary-row muted"><span>Subtotal</span><span>{money(subtotal)}</span></div>
            {discount > 0 && <div className="summary-row muted"><span>Discount ({promo})</span><span>-{money(discount)}</span></div>}
            <div className="summary-row muted"><span>Shipping</span><span>{shippingCost ? money(shippingCost) : 'Free'}</span></div>
            <div className="summary-row muted"><span>Estimated tax ({Math.round(TAX_RATE * 100)}%)</span><span>{money(tax)}</span></div>
            <div className="summary-row total"><span>Total</span><span>{money(total)}</span></div>
            <Button variant="ghost" className="edit-bag" onClick={() => setBagOpen(true)}>Edit bag</Button>
          </aside>
        </div>
      </main>
    </SiteShell>
  );
}
