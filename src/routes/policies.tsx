import { createFileRoute, Link } from '@tanstack/react-router';
import { Info, RotateCcw, ShieldCheck, Truck } from 'lucide-react';
import { SiteShell } from '@/components/site-shell';
import { policySections } from '@/lib/policies';

export const Route = createFileRoute('/policies')({
  head: () => ({ meta: [
    { title: 'Shipping, returns, care and privacy policies — Perspective Jewellers' },
    { name: 'description', content: 'Free standard shipping, 30-day returns, a 1-year warranty, care instructions, privacy and terms for Perspective Jewellers.' },
    { property: 'og:title', content: 'Store policies — Perspective Jewellers' },
  ] }),
  component: Policies,
});

function Policies() {
  return (
    <SiteShell>
      <main className="section policies-page">
        <div className="section-heading">
          <div><div className="eyebrow text-primary">Store policies</div><h1 className="page-title">Clear and simple.</h1></div>
          <p className="learn-intro">Everything you need to know before you buy.</p>
        </div>
        <p className="demo-banner"><Info size={14} /> Sample policies for a school project. They are not legal advice and would need review before a real launch.</p>

        <div className="policy-highlights">
          <div><Truck strokeWidth={1.3} /><strong>Free standard shipping</strong><span>Ships in 2 business days</span></div>
          <div><RotateCcw strokeWidth={1.3} /><strong>30-day returns</strong><span>For unworn pieces</span></div>
          <div><ShieldCheck strokeWidth={1.3} /><strong>1-year warranty</strong><span>Against manufacturing faults</span></div>
        </div>

        <div className="policy-layout">
          <nav className="policy-nav" aria-label="Policy sections">
            {policySections.map(sec => <Link key={sec.id} to="/policies" hash={sec.id}>{sec.title}</Link>)}
          </nav>
          <div className="policy-sections">
            {policySections.map(sec => (
              <section key={sec.id} id={sec.id} className="policy-section">
                <h2>{sec.title}</h2>
                <p className="policy-summary">{sec.summary}</p>
                <ul>{sec.points.map(point => <li key={point}>{point}</li>)}</ul>
              </section>
            ))}
            <p className="muted-note">Questions? Email hello@perspectivejewellers.example (sample address).</p>
          </div>
        </div>
      </main>
    </SiteShell>
  );
}
