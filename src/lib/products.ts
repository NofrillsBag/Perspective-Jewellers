import ring from '@/assets/orbit-ring.jpg';
import earrings from '@/assets/earrings.jpg';
import necklace from '@/assets/necklace.jpg';
import bracelet from '@/assets/bracelet.svg';
import studs from '@/assets/studs.svg';
import pendant from '@/assets/pendant.svg';
import cuff from '@/assets/cuff.svg';
import gemring from '@/assets/gemring.svg';
import stack from '@/assets/stack.svg';
import drops from '@/assets/drops.svg';
import choker from '@/assets/choker.svg';

export type Metal = 'gold' | 'silver';
export type ProductId = 'ring' | 'earrings' | 'necklace' | 'bracelet' | 'studs' | 'pendant' | 'cuff' | 'gemring' | 'stack' | 'drops' | 'choker';
export type FontId = 'script' | 'serif' | 'modern';
export type Category = 'rings' | 'earrings' | 'necklaces' | 'bracelets';
export type CertId = 'hallmark' | 'rjc' | 'scs' | 'fairmined' | 'lab' | 'plastic';

/** Sample certifications. Shown for the concept storefront only; each one must be verified before a real launch. */
export const certInfo: Record<CertId, { label: string; detail: string }> = {
  hallmark: { label: 'Hallmarked 925', detail: 'Metal purity stamp on every piece' },
  rjc: { label: 'RJC Chain of Custody', detail: 'Metal tracked back to its source by an outside audit' },
  scs: { label: 'SCS Recycled Content', detail: 'Independent check that the metal is recycled' },
  fairmined: { label: 'Fairmined Gold', detail: 'Gold from certified small-scale miners' },
  lab: { label: 'Lab-grown report', detail: 'Stone grading report with a checkable number' },
  plastic: { label: 'Plastic-free packaging', detail: 'Recycled card box, no plastic wrap' },
};

export type Product = {
  id: ProductId;
  name: string;
  price: number;
  image: string;
  material: string;
  tag: string;
  pitch: string;
  category: Category;
  /** Shown on the home page grid. Everything is shown in the catalogue. */
  featured: boolean;
  /** Short eco headline used on cards, e.g. "100% recycled gold". */
  ecoHeadline: string;
  /** How this piece is eco-friendly, in short plain points. */
  eco: string[];
  certs: CertId[];
  /** GEO/SEO question and answer shown under the product in the catalogue. */
  seo: { question: string; answer: string };
};

export const products: Product[] = [
  {
    id: 'ring', name: 'The Terra Ring', price: 125, image: ring, material: 'Recycled gold vermeil', tag: 'A new everyday', category: 'rings', featured: true,
    pitch: 'Soft, organic curves that feel like a river stone. A good first piece.',
    ecoHeadline: '100% recycled gold vermeil',
    eco: ['Made from recycled silver with a gold layer', 'No new mining needed for the metal', 'Plastic-free recycled-card box'],
    certs: ['hallmark', 'scs', 'plastic'],
    seo: { question: 'Are you looking for an eco-friendly gold ring?', answer: 'The Terra Ring is a sustainable gold vermeil ring made from recycled metal in Toronto. It is a good everyday ethical ring for anyone who wants jewellery with a lighter footprint.' },
  },
  {
    id: 'earrings', name: 'The Sol Hoops', price: 145, image: earrings, material: 'Recycled gold vermeil', tag: 'Quietly sculptural', category: 'earrings', featured: true,
    pitch: 'Thick, sculpted hoops that make a statement without shouting.',
    ecoHeadline: '100% recycled gold vermeil',
    eco: ['Recycled metal, same quality as new', 'Hollow-form hoops use less metal', 'Nickel-free posts for sensitive ears'],
    certs: ['hallmark', 'scs', 'plastic'],
    seo: { question: 'Are you looking for an eco-friendly earring?', answer: 'The Sol Hoops are sustainable gold hoop earrings made from recycled gold vermeil. If you want ethical, nickel-free earrings in Toronto or anywhere in Canada, these are a good place to start.' },
  },
  {
    id: 'necklace', name: 'The Pebble Necklace', price: 110, image: necklace, material: 'Recycled gold vermeil', tag: 'Close to nature', category: 'necklaces', featured: true,
    pitch: 'A fine chain and one small pebble. Easy to wear every day.',
    ecoHeadline: '100% recycled gold vermeil',
    eco: ['Recycled metal chain and pendant', 'Small and light, so less material used', 'Repair-friendly clasp to keep it for years'],
    certs: ['hallmark', 'scs', 'plastic'],
    seo: { question: 'Looking for a sustainable necklace you can wear every day?', answer: 'The Pebble Necklace is a minimalist eco-friendly gold necklace made from recycled metal. It is a simple ethical pendant necklace that layers well and lasts.' },
  },
  {
    id: 'bracelet', name: 'The River Bead Bracelet', price: 135, image: bracelet, material: 'Recycled sterling silver', tag: 'New', category: 'bracelets', featured: true,
    pitch: 'A ring of tiny silver beads that moves like water on your wrist.',
    ecoHeadline: '100% recycled sterling silver',
    eco: ['Recycled sterling silver beads', 'Hand-strung with a repairable clasp', 'Plastic-free packaging'],
    certs: ['hallmark', 'scs', 'plastic'],
    seo: { question: 'Are you looking for an eco-friendly silver bracelet?', answer: 'The River Bead Bracelet is a sustainable sterling silver bracelet made from recycled silver. It is an ethical beaded bracelet for everyday wear and for gifts.' },
  },
  {
    id: 'studs', name: 'The Seed Studs', price: 85, image: studs, material: 'Recycled gold vermeil, freshwater pearl', tag: 'New', category: 'earrings', featured: true,
    pitch: 'Small pearl studs in a plain gold frame. Light and easy.',
    ecoHeadline: 'Recycled gold + cultured pearl',
    eco: ['Recycled gold vermeil settings', 'Cultured freshwater pearls grow without mining', 'Tiny pieces use very little metal'],
    certs: ['hallmark', 'scs', 'plastic'],
    seo: { question: 'Are you looking for eco-friendly stud earrings?', answer: 'The Seed Studs are sustainable pearl stud earrings set in recycled gold vermeil. They suit sensitive ears and work as ethical everyday earrings or a thoughtful gift.' },
  },
  {
    id: 'pendant', name: 'The Dewdrop Pendant', price: 120, image: pendant, material: 'Recycled gold vermeil', tag: 'New', category: 'necklaces', featured: true,
    pitch: 'One smooth teardrop on a fine chain, like a drop of morning dew.',
    ecoHeadline: 'Fairmined-sourced gold layer',
    eco: ['Gold layer from Fairmined-certified small-scale miners', 'Recycled silver core', 'Made in small batches, not mass produced'],
    certs: ['hallmark', 'fairmined', 'rjc', 'plastic'],
    seo: { question: 'Are you looking for an ethical teardrop pendant necklace?', answer: 'The Dewdrop Pendant is an ethically sourced gold teardrop necklace made with Fairmined-certified gold and recycled silver. It is a conflict-free, sustainable pendant for everyday wear.' },
  },
  {
    id: 'cuff', name: 'The Canopy Cuff', price: 160, image: cuff, material: 'Recycled sterling silver', tag: 'New', category: 'bracelets', featured: true,
    pitch: 'A smooth open cuff that curves around the wrist like a branch.',
    ecoHeadline: 'Recycled silver, plastic-free',
    eco: ['Cast from recycled sterling silver', 'Open, adjustable fit lasts for years', 'Ships in a recycled-card box'],
    certs: ['hallmark', 'scs', 'rjc', 'plastic'],
    seo: { question: 'Are you looking for a sustainable cuff bracelet?', answer: 'The Canopy Cuff is an eco-friendly sterling silver cuff bracelet made from recycled silver. It is an adjustable, ethical statement bracelet made to be worn for a long time.' },
  },
  {
    id: 'gemring', name: 'The Moss Gem Ring', price: 175, image: gemring, material: 'Recycled gold vermeil, lab-grown emerald', tag: 'New', category: 'rings', featured: true,
    pitch: 'A deep green lab-grown emerald on a smooth gold band.',
    ecoHeadline: 'Lab-grown emerald, no mining',
    eco: ['Lab-grown emerald: no gemstone mining', 'Recycled gold vermeil band', 'Grading report with a checkable number'],
    certs: ['hallmark', 'lab', 'scs', 'plastic'],
    seo: { question: 'Are you looking for an ethical emerald ring?', answer: 'The Moss Gem Ring is a conflict-free emerald ring with a lab-grown stone and a recycled gold band. It is a sustainable alternative to a mined gemstone ring and a good ethical engagement-style choice.' },
  },
  {
    id: 'stack', name: 'The Strata Stacking Rings', price: 95, image: stack, material: 'Recycled gold vermeil', tag: 'Set of three', category: 'rings', featured: false,
    pitch: 'Three slim bands that you can wear together or one at a time.',
    ecoHeadline: 'Set of 3, recycled gold vermeil',
    eco: ['Recycled metal in all three bands', 'Wear them many ways, so you buy less', 'Plastic-free packaging'],
    certs: ['hallmark', 'scs', 'plastic'],
    seo: { question: 'Are you looking for eco-friendly stacking rings?', answer: 'The Strata Stacking Rings are a set of three sustainable gold stacking rings made from recycled vermeil. They are slim, ethical, and easy to mix and match.' },
  },
  {
    id: 'drops', name: 'The Fern Drop Earrings', price: 98, image: drops, material: 'Recycled gold vermeil', tag: 'Light and long', category: 'earrings', featured: false,
    pitch: 'Long, light teardrops that sway when you move.',
    ecoHeadline: '100% recycled gold vermeil',
    eco: ['Recycled metal, no new mining', 'Light hollow drops use less metal', 'Nickel-free ear wires'],
    certs: ['hallmark', 'scs', 'plastic'],
    seo: { question: 'Are you looking for eco-friendly drop earrings?', answer: 'The Fern Drop Earrings are sustainable gold drop earrings made from recycled gold vermeil. They are lightweight, nickel-free ethical earrings for evenings and everyday.' },
  },
  {
    id: 'choker', name: 'The Sprout Choker', price: 105, image: choker, material: 'Recycled sterling silver', tag: 'Fine and close', category: 'necklaces', featured: false,
    pitch: 'A fine silver chain with three small beads, worn close to the neck.',
    ecoHeadline: '100% recycled sterling silver',
    eco: ['Recycled sterling silver chain', 'Adjustable length fits many wearers', 'Plastic-free packaging'],
    certs: ['hallmark', 'scs', 'rjc', 'plastic'],
    seo: { question: 'Are you looking for a sustainable silver choker?', answer: 'The Sprout Choker is an eco-friendly sterling silver choker made from recycled silver. It is an ethical, adjustable necklace that layers with longer chains.' },
  },
];

export const categories: { id: Category | 'all'; label: string }[] = [
  { id: 'all', label: 'All' }, { id: 'rings', label: 'Rings' }, { id: 'earrings', label: 'Earrings' },
  { id: 'necklaces', label: 'Necklaces' }, { id: 'bracelets', label: 'Bracelets' },
];

export const getProduct = (id: ProductId): Product => products.find(p => p.id === id) ?? products[0]!;

export const metalLabel: Record<Metal, string> = { gold: 'Gold', silver: 'Silver' };

/** Engraving colours come from the same design tokens as the 3D model finish. */
export const engravingColor: Record<Metal, string> = {
  gold: 'var(--model-gold)',
  silver: 'var(--model-silver)',
};

export const engravingFonts: { id: FontId; label: string; family: string }[] = [
  { id: 'script', label: 'Script', family: "'Great Vibes', cursive" },
  { id: 'serif', label: 'Serif', family: "'Italiana', serif" },
  { id: 'modern', label: 'Modern', family: "'DM Sans', sans-serif" },
];

export const getFontFamily = (id: FontId) => engravingFonts.find(f => f.id === id)?.family ?? engravingFonts[0]!.family;

export const ENGRAVING_PRICE = 15;
export const ENGRAVING_MAX = 18;
export const EXPRESS_SHIPPING = 18;
export const TAX_RATE = 0.13;
