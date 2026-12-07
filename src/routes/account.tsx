import { createFileRoute, Link } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { ArrowRight, Inbox, Package } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { SiteShell } from '@/components/site-shell';
import { useShop } from '@/lib/shop';
import { money, readEmails, readOrders, type MockEmail, type OrderRecord } from '@/lib/orders';

export const Route = createFileRoute('/account')({
  head: () => ({ meta: [
    { title: 'My account — Perspective Jewellers' },
    { name: 'description', content: 'Your orders and order emails.' },
    { name: 'robots', content: 'noindex' },
  ] }),
  component: Account,
});

const dateText = (iso: string) => { const d = new Date(iso); return Number.isNaN(d.getTime()) ? '' : d.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }); };

function Account() {
  const { email, user, logout } = useShop();
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [emails, setEmails] = useState<MockEmail[]>([]);

  useEffect(() => {
    if (!email) return;
    setOrders(readOrders(email));
    setEmails(readEmails(email));
  }, [email]);

  if (!email) {
    return (
      <SiteShell>
        <main className="section login-page">
          <div className="login-card">
            <h1 className="page-title">Please log in.</h1>
            <p className="lead">Log in with your email to see your orders.</p>
            <Button variant="editorial" asChild><Link to="/login">Log in <ArrowRight /></Link></Button>
          </div>
        </main>
      </SiteShell>
    );
  }

  return (
    <SiteShell>
      <main className="section account-page">
        <div className="section-heading">
          <div><div className="eyebrow text-primary">My account</div><h1 className="page-title">Hello, {user}.</h1></div>
          <div className="account-who"><span>{email}</span><Button variant="editorialOutline" onClick={() => { logout(); toast('You have been logged out'); }}>Log out</Button></div>
        </div>

        <section aria-labelledby="orders-h" className="account-block">
          <h2 id="orders-h"><Package size={18} strokeWidth={1.4} /> Orders</h2>
          {orders.length === 0 ? <p className="muted-note">No orders yet. <Link className="text-link" to="/catalogue">Browse the catalogue</Link></p> : orders.map(o => (
            <details className="account-item" key={o.number}>
              <summary><strong>{o.number}</strong><span>{dateText(o.date)}</span><span>{money(o.total)}</span></summary>
              <ul>{o.items.map((i, n) => <li key={`${i.name}-${n}`}>{i.name} · {i.metal}{i.engraving ? ` · engraved “${i.engraving}”` : ''} <span>{money(i.price)}</span></li>)}</ul>
              <p className="muted-note">Paid with {o.paidWith}. Shipping to {o.shipTo}.</p>
            </details>
          ))}
        </section>

        <section aria-labelledby="inbox-h" className="account-block">
          <h2 id="inbox-h"><Inbox size={18} strokeWidth={1.4} /> Order emails</h2>
          <p className="demo-banner">Demo inbox: these are simulated emails saved in this browser. No real email is sent.</p>
          {emails.length === 0 ? <p className="muted-note">No emails yet. Your order confirmation will appear here after you check out.</p> : emails.map(m => (
            <details className="account-item" key={m.id}>
              <summary><strong>{m.subject}</strong><span>{dateText(m.date)}</span></summary>
              <p className="muted-note">To: {m.to}</p>
              <pre className="email-body">{m.body}</pre>
            </details>
          ))}
        </section>
      </main>
    </SiteShell>
  );
}
