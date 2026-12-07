import { BadgeCheck, Leaf, ScrollText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { certInfo, type CertId, type Product } from '@/lib/products';
import { productDetails } from '@/lib/product-details';
import { SHIPPING, shippingLine } from '@/lib/policies';
import { Link } from '@tanstack/react-router';

/** Certification badges for one product. Sample data for the concept storefront. */
export function CertBadges({ certs }: { certs: CertId[] }) {
  return (
    <ul className="cert-badges" aria-label="Certifications (sample)">
      {certs.map(id => (
        <li key={id} title={certInfo[id].detail}><BadgeCheck size={13} strokeWidth={1.5} />{certInfo[id].label}</li>
      ))}
    </ul>
  );
}

/** "How is this piece eco-friendly?" short list. */
export function EcoList({ product, heading = true }: { product: Product; heading?: boolean }) {
  return (
    <div className="eco-box">
      {heading && <div className="eco-head"><Leaf size={14} strokeWidth={1.5} /> Why it&rsquo;s eco-friendly</div>}
      <ul>{product.eco.map(point => <li key={point}>{point}</li>)}</ul>
    </div>
  );
}

/** Metal, stone, finish, sizing, care and shipping in one place, so shoppers do not have to hunt for them. */
export function ProductSpecs({ product, open = false }: { product: Product; open?: boolean }) {
  const d = productDetails[product.id];
  return (
    <details className="specs" open={open}>
      <summary>Materials, sizing, care &amp; shipping</summary>
      <dl>
        <dt>Metal</dt><dd>{d.metal}</dd>
        <dt>Stone</dt><dd>{d.stone}</dd>
        <dt>Finish</dt><dd>{d.finish}</dd>
        <dt>Sizing</dt><dd>{d.sizing}</dd>
        <dt>Care</dt><dd><ul>{d.care.map(c => <li key={c}>{c}</li>)}</ul></dd>
        <dt>Shipping</dt><dd>{shippingLine} Express: {SHIPPING.express}.</dd>
        <dt>Returns</dt><dd>30 days for unworn pieces. Engraved pieces are final sale. <Link className="text-link" to="/policies" hash="returns">Read our policies</Link></dd>
      </dl>
    </details>
  );
}

/** A sample certificate of authenticity for one piece. */
export function CertificateButton({ product }: { product: Product }) {
  const d = productDetails[product.id];
  const number = `PJ-${product.id.toUpperCase()}-2026-001`;
  return (
    <Dialog>
      <DialogTrigger asChild><Button variant="ghost" className="cert-open"><ScrollText strokeWidth={1.4} />View sample certificate</Button></DialogTrigger>
      <DialogContent>
        <DialogTitle className="viewer-title">Certificate of authenticity</DialogTitle>
        <DialogDescription>Sample document for the concept storefront. Real certificates would be issued with each order.</DialogDescription>
        <div className="certificate" aria-label={`Sample certificate for ${product.name}`}>
          <div className="certificate-seal"><BadgeCheck size={28} strokeWidth={1.2} /></div>
          <h3>{product.name}</h3>
          <dl>
            <dt>Certificate no.</dt><dd>{number}</dd>
            <dt>Metal</dt><dd>{d.metal}</dd>
            <dt>Stone</dt><dd>{d.stone}</dd>
            <dt>Finish</dt><dd>{d.finish}</dd>
            <dt>Certifications</dt><dd>{product.certs.map(c => certInfo[c].label).join(', ')}</dd>
            <dt>Issued by</dt><dd>Perspective Jewellers (sample)</dd>
          </dl>
        </div>
      </DialogContent>
    </Dialog>
  );
}
