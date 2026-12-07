import { createFileRoute, Link } from '@tanstack/react-router';
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, Lock, Mail, ShoppingBag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SiteShell } from '@/components/site-shell';
import { ENGRAVING_PRICE, EXPRESS_SHIPPING, TAX_RATE, getProduct, metalLabel } from '@/lib/products';
import { useShop } from '@/lib/shop';
import { SHIPPING } from '@/lib/policies';
import { computeTotals } from '@/lib/pricing';
import { confirmCheckout, createCheckoutSession } from '@/lib/stripe.functions';
import { AddressMap } from '@/components/address-map';
import { bagToLines, money, readEmails, readOrders, saveOrderWithEmail, type MockEmail, type OrderRecord } from '@/lib/orders';
import { productDescriptions } from '@/lib/viewer-accessibility';

export const Route = createFileRoute('/checkout')({
  head: () => ({ meta: [
    { title: 'Checkout — Perspective Jewellers' },
    { name: 'description', content: 'Checkout for Perspective Jewellers. Pay securely by card with Stripe.' },
    { property: 'og:title', content: 'Checkout — Perspective Jewellers' },
    { name: 'robots', content: 'noindex' },
  ] }),
  component: Checkout,
});

type Fields = {
  email: string; name: string; address: string; city: string; region: string; postal: string; country: string;
};
type Errors = Partial<Record<keyof Fields, string>>;
type Shipping = 'standard' | 'express';

const FIELDS_KEY = 'pj-checkout-fields';
const empty: Fields = { email: '', name: '', address: '', city: '', region: '', postal: '', country: 'Canada' };
type EmailStatus = 'sending' | 'sent' | 'simulated' | 'failed';

/** Every delivery field only has to be filled in. Card details are entered on Stripe's own page, never here. */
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
  const [processing, setProcessing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [payError, setPayError] = useState('');
  const [order, setOrder] = useState<OrderRecord | null>(null);
  const [sentEmail, setSentEmail] = useState<MockEmail | null>(null);
  const [mapSignal, setMapSignal] = useState(0);
  const [emailStatus, setEmailStatus] = useState<EmailStatus>('sending');
  const handledReturn = useRef(false);
  // Pre-fill the name from the demo login (only if the field is still empty).
  useEffect(() => { if (user) setFields(prev => prev.name ? prev : { ...prev, name: user }); }, [user]);
  // Pre-fill the email from the login so the confirmation goes to the account.
  useEffect(() => { if (accountEmail) setFields(prev => prev.email ? prev : { ...prev, email: accountEmail }); }, [accountEmail]);

  const { shipping: shippingCost, tax, total } = computeTotals(subtotal, null, shipping);

  // When Stripe sends the shopper back, verify the payment on the server and show the confirmation.
  useEffect(() => {
    if (handledReturn.current) return;
    handledReturn.current = true;
    const params = new URLSearchParams(window.location.search);
    const sessionId = params.get('session_id');
    if (params.get('canceled')) {
      try { const saved = window.sessionStorage.getItem(FIELDS_KEY); if (saved) setFields({ ...empty, ...(JSON.parse(saved) as Partial<Fields>) }); } catch { /* ignore */ }
      setPayError('Payment was canceled. Your bag is still here whenever you are ready.');
      window.history.replaceState(null, '', '/checkout');
    }
    if (!sessionId) return;
    setConfirming(true);
    confirmCheckout({ data: { sessionId } })
      .then(result => {
        if (result.status !== 'paid') {
          setPayError(result.status === 'unpaid' ? 'Your payment was not completed, so you have not been charged. Please try again.' : 'We could not confirm your payment right now. Please check your email for a Stripe receipt or contact us.');
          return;
        }
        const placed = result.order;
        // Reloading the page must not create a second order.
        const known = readOrders().some(o => o.number === placed.number);
        setSentEmail(known ? (readEmails().find(m => m.orderNumber === placed.number) ?? null) : saveOrderWithEmail(placed));
        setOrder(placed);
        setEmailStatus(result.email);
        clearBag();
        try { window.sessionStorage.removeItem(FIELDS_KEY); } catch { /* ignore */ }
      })
      .catch(() => setPayError('We could not confirm your payment right now. Please check your email for a Stripe receipt or contact us.'))
      .finally(() => { setConfirming(false); window.history.replaceState(null, '', '/checkout'); window.scrollTo({ top: 0 }); });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const set = (key: keyof Fields) => (value: string) => { setFields(prev => ({ ...prev, [key]: value })); if (errors[key]) setErrors(prev => ({ ...prev, [key]: undefined })); };
  const bind = (key: keyof Fields) => ({
    id: `co-${key}`,
    className: 'field-input',
    value: fields[key],
    'aria-invalid': !!errors[key],
    'aria-describedby': errors[key] ? `co-${key}-error` : undefined,
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => set(key)(e.target.value),
  });

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (processing || bag.length === 0) return;
    const found = validate(fields);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) { document.getElementById(`co-${first}`)?.focus(); return; }
    setProcessing(true);
    setPayError('');
    const details = {
      orderNumber: `PJ-${Math.floor(100000 + Math.random() * 900000)}`,
      email: fields.email.trim().toLowerCase(),
      name: fields.name.trim(),
      shipTo: `${fields.address.trim()}, ${fields.city.trim()}, ${fields.region.trim()} ${fields.postal.trim()}, ${fields.country.trim()}`,
    };
    try { window.sessionStorage.setItem(FIELDS_KEY, JSON.stringify(fields)); } catch { /* ignore */ }
    try {
      const result = await createCheckoutSession({ data: { ...details, shipping, promo: null, origin: window.location.origin, items: bag.map(i => ({ productId: i.productId, metal: i.metal, engraving: i.engraving })) } });
      if (result.status === 'ok') { window.location.assign(result.url); return; }
      if (result.status === 'not_configured') {
        // No Stripe key on this server: record the order without taking payment so the site still works end to end.
        const placed: OrderRecord = { number: details.orderNumber, date: new Date().toISOString(), email: details.email, name: details.name, shipTo: details.shipTo, shippingMethod: shipping, paidWith: 'No payment taken (payments not set up)', testMode: true, items: bagToLines(bag), subtotal, discount: 0, shipping: shippingCost, tax, total };
        setSentEmail(saveOrderWithEmail(placed));
        setOrder(placed);
        setEmailStatus('simulated');
        clearBag();
        window.scrollTo({ top: 0 });
      } else setPayError(result.message);
    } catch {
      setPayError('We could not start the payment. Please check your connection and try again.');
    }
    setProcessing(false);
  };

  if (order) {
    return (
      <SiteShell>
        <main className="section checkout-page">
          <div className="confirmation">
            <CheckCircle2 className="confirmation-icon" strokeWidth={1.2} />
            <div className="eyebrow text-primary">Order confirmed</div>
            <h1 className="page-title">Thank you{user ? `, ${user}` : ''}.</h1>
            <p className="lead">Order <strong>{order.number}</strong> is confirmed. Thank you for your order.</p>
            {order.testMode && <p className="muted-note">Placed in test mode: no money was taken and nothing will ship.</p>}
            <p className="email-status" role="status">{emailStatus === 'sending' ? 'Sending your confirmation email…' : emailStatus === 'sent' ? <>We emailed a confirmation to <strong>{order.email}</strong>. Check your inbox and spam folder.</> : emailStatus === 'simulated' ? 'Email sending is not switched on for this site yet, so the email below is a preview only.' : 'We could not send the email, but your order is saved. A copy is below and in your account.'}</p>
            <div className="summary-card">
              {order.items.map((item, n) => <div className="summary-row" key={`${item.name}-${n}`}><span>{item.name} · {item.metal}{item.engraving ? ` · engraved “${item.engraving}”` : ''}</span><span>{money(item.price)}</span></div>)}
              <div className="summary-row muted"><span>Shipping ({order.shippingMethod})</span><span>{order.shipping ? money(order.shipping) : 'Free'}</span></div>
              <div className="summary-row muted"><span>Estimated tax</span><span>{money(order.tax)}</span></div>
              <div className="summary-row total"><span>Total</span><span>{money(order.total)}</span></div>
              <div className="summary-row muted"><span>Paid with</span><span>{order.paidWith}</span></div>
            </div>
            {sentEmail && <div className="email-preview">
              <div className="email-preview-head"><Mail size={15} /><strong>{emailStatus === 'sent' ? 'Copy of the email we sent' : 'Email preview'}</strong>{emailStatus !== 'sent' && <span>(not delivered. Saved in your account)</span>}</div>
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

  if (confirming) {
    return (
      <SiteShell>
        <main className="section checkout-page">
          <div className="confirmation">
            <Lock className="confirmation-icon" strokeWidth={1.2} />
            <h1 className="page-title">Confirming your payment…</h1>
            <p className="lead" role="status">One moment. Please do not close this page.</p>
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
        <div className="eyebrow text-primary">Secure checkout</div>
        <h1 className="page-title">Almost yours.</h1>
        {payError && <p className="pay-error" role="alert">{payError}</p>}
        <div className="checkout-grid">
          <form onSubmit={e => void submit(e)} noValidate className="checkout-form" aria-label="Checkout form">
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
              <legend>Payment</legend>
              <p className="muted-note"><Lock size={13} /> You will enter your card details on Stripe&rsquo;s secure payment page. We never see or store your card number.</p>
            </fieldset>
            <Button type="submit" variant="editorial" className="place-order" disabled={processing}>{processing ? 'Opening secure payment…' : `Pay ${money(total)} securely`}</Button>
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
