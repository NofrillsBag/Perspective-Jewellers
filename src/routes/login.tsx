import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { useId, useState } from 'react';
import { ArrowRight, Info, Mail } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { SiteShell } from '@/components/site-shell';
import { useShop } from '@/lib/shop';

export const Route = createFileRoute('/login')({
  head: () => ({ meta: [
    { title: 'Log in — Perspective Jewellers' },
    { name: 'description', content: 'Log in with your email to see your orders and order emails.' },
    { name: 'robots', content: 'noindex' },
  ] }),
  component: LoginPage,
});

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function LoginPage() {
  const { email: current, user, login, logout } = useShop();
  const navigate = useNavigate();
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  const id = useId();

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const clean = value.trim();
    if (!EMAIL.test(clean)) { setError('Enter a valid email address, like name@example.com.'); return; }
    login(clean);
    toast.success('You are logged in');
    void navigate({ to: '/account' });
  };

  return (
    <SiteShell>
      <main className="section login-page">
        <div className="login-card">
          <div className="eyebrow text-primary">Your account</div>
          {current ? <>
            <h1 className="page-title">Hello, {user}.</h1>
            <p className="lead">You are logged in as <strong>{current}</strong>.</p>
            <div className="bag-actions">
              <Button variant="editorial" asChild><Link to="/account">View my account <ArrowRight /></Link></Button>
              <Button variant="editorialOutline" onClick={() => { logout(); toast('You have been logged out'); }}>Log out</Button>
            </div>
          </> : <>
            <h1 className="page-title">Log in with your email.</h1>
            <p className="lead">Enter your email to see your orders and the order emails we send you. No password needed.</p>
            <form onSubmit={submit} noValidate className="form-stack" aria-label="Log in">
              <div className="field">
                <label htmlFor={id}>Email</label>
                <input id={id} className="field-input" type="email" autoFocus autoComplete="email" inputMode="email" placeholder="name@example.com" value={value} aria-invalid={!!error} aria-describedby={error ? `${id}-error` : undefined} onChange={e => { setValue(e.target.value); setError(''); }} />
                {error && <p id={`${id}-error`} className="field-error" role="alert">{error}</p>}
              </div>
              <Button type="submit" variant="editorial"><Mail />Continue <ArrowRight /></Button>
            </form>
            <p className="demo-banner"><Info size={14} /> Demo login: no password is checked and no account is created on a server. Your email is saved only in this browser.</p>
          </>}
        </div>
      </main>
    </SiteShell>
  );
}
