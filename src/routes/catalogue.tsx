import { createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';
import { BadgeCheck, Info, Scan, ShoppingBag } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { SiteShell } from '@/components/site-shell';
import { CertBadges, CertificateButton, EcoList, ProductSpecs } from '@/components/eco-details';
import { categories, certInfo, products, type CertId, type Category } from '@/lib/products';
import { certificates, materials } from '@/lib/education';
import { useShop } from '@/lib/shop';
import { productDescriptions } from '@/lib/viewer-accessibility';

const SITE = 'https://perspectivejewellers.example';

// Structured data helps search engines and AI answer engines (GEO) understand each product and question.
const jsonLd = JSON.stringify([
  {
    '@context': 'https://schema.org', '@type': 'ItemList', name: 'Eco-friendly jewellery catalogue',
    itemListElement: products.map((p, i) => ({
      '@type': 'ListItem', position: i + 1,
      item: { '@type': 'Product', name: p.name, description: `${p.pitch} ${p.eco.join('. ')}.`, material: p.material, brand: { '@type': 'Brand', name: 'Perspective Jewellers' }, offers: { '@type': 'Offer', price: p.price, priceCurrency: 'CAD', availability: 'https://schema.org/InStock', url: `${SITE}/catalogue#${p.id}` } },
    })),
  },
  {
    '@context': 'https://schema.org', '@type': 'FAQPage',
    mainEntity: products.map(p => ({ '@type': 'Question', name: p.seo.question, acceptedAnswer: { '@type': 'Answer', text: p.seo.answer } })),
  },
]);

export const Route = createFileRoute('/catalogue')({
  head: () => ({
    meta: [
      { title: 'Eco-friendly jewellery catalogue: rings, earrings, necklaces, bracelets — Perspective Jewellers' },
      { name: 'description', content: 'Browse sustainable, ethically sourced jewellery made from recycled gold and silver. Every piece shows how it is eco-friendly, its certifications, and a 360° view.' },
      { name: 'keywords', content: 'eco-friendly jewellery, sustainable earrings, ethical rings, recycled gold necklace, lab-grown emerald ring, Toronto jewellery, Canada' },
      { property: 'og:title', content: 'Eco-friendly jewellery catalogue — Perspective Jewellers' },
      { property: 'og:description', content: 'Recycled metals, sample certifications and 360° views for every piece.' },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
    scripts: [{ type: 'application/ld+json', children: jsonLd }],
  }),
  component: Catalogue,
});

function Catalogue() {
  const { openProduct, addToBag, setBagOpen } = useShop();
  const [filter, setFilter] = useState<Category | 'all'>('all');
  const shown = products.filter(p => filter === 'all' || p.category === filter);
  const quickAdd = (id: typeof products[number]['id'], name: string) => {
    addToBag({ productId: id, metal: 'gold', engraving: '', font: 'script' });
    toast.success(`${name} added to your bag`);
    setBagOpen(true);
  };
  return <SiteShell>
    <main className="section catalogue">
      <div className="section-heading">
        <div><div className="eyebrow text-primary">The catalogue</div><h1 className="page-title">Every piece, in detail.</h1></div>
        <p className="learn-intro">Each piece lists how it is eco-friendly, its metal, stone, sizing and care, and which certifications apply. <strong>Below explains certain terms in detail.</strong></p>
      </div>
      <p className="demo-banner"><Info size={14} /> Concept storefront: certifications shown are samples for this school project and would need verifying before a real launch.</p>

      <div className="filter-row" role="group" aria-label="Filter by type">
        {categories.map(c => <button key={c.id} type="button" className="filter-chip" aria-pressed={filter === c.id} onClick={() => setFilter(c.id)}>{c.label}</button>)}
        <span className="filter-count" aria-live="polite">{shown.length} pieces</span>
      </div>

      <div className="catalogue-grid">
        {shown.map(p => (
          <article className="catalogue-card" id={p.id} key={p.id}>
            <div className="product-image">
              <img src={p.image} alt={productDescriptions[p.id]} width={1024} height={1024} loading="lazy" />
              <span className="product-tag">{p.tag}</span>
              <Button variant="ghost" className="product-view" onClick={() => openProduct(p.id)}><Scan strokeWidth={1.3} />View in 360°</Button>
            </div>
            <div className="product-meta"><h2>{p.name}</h2><span>${p.price}</span></div>
            <p className="product-material">{p.material}</p>
            <p className="eco-badge-line">{p.ecoHeadline}</p>
            <EcoList product={p} />
            <CertBadges certs={p.certs} />
            <CertificateButton product={p} />
            <ProductSpecs product={p} />
            <div className="seo-note">
              <h3>{p.seo.question}</h3>
              <p>{p.seo.answer}</p>
            </div>
            <Button variant="editorialOutline" className="catalogue-add" onClick={() => quickAdd(p.id, p.name)}><ShoppingBag />Add to bag</Button>
          </article>
        ))}
      </div>

      <section className="certificates" id="certificates" aria-labelledby="certs-h">
        <h2 id="certs-h">Certificates &amp; guarantees</h2>
        <p className="learn-intro">Gold vermeil means gold over silver. <strong>Below explains certain terms in detail.</strong> Each badge's plain meaning and how many pieces carry it. Sample certifications for this concept project.</p>
        <div className="cert-grid">
          {(Object.keys(certInfo) as CertId[]).map(id => (
            <div className="cert-card" key={id}>
              <BadgeCheck strokeWidth={1.3} />
              <h3>{certInfo[id].label}</h3>
              <p>{certInfo[id].detail}.</p>
              <span>{products.filter(p => p.certs.includes(id)).length} of {products.length} pieces</span>
            </div>
          ))}
        </div>
      </section>

      <section className="catalogue-guide" aria-label="Materials and certifications guide">
        <h2>Materials &amp; more certificates</h2>
        <Accordion type="multiple">
          <AccordionItem value="materials">
            <AccordionTrigger>Materials, in plain words</AccordionTrigger>
            <AccordionContent>
              <ul className="guide-list">{materials.map(m => <li key={m.title}><strong>{m.title}.</strong> {m.tagline}: {m.points[0]}.</li>)}</ul>
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="more">
            <AccordionTrigger>Other certificates you may see</AccordionTrigger>
            <AccordionContent>
              <ul className="guide-list">{certificates.map(c => <li key={c.title}><strong>{c.title}.</strong> {c.tagline}: {c.points[0]}.</li>)}</ul>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </section>
    </main>
  </SiteShell>;
}
