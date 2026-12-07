import type { ProductId } from '@/lib/products';

export const productDescriptions: Record<ProductId, string> = {
  ring: 'The Terra Ring: a polished gold-tone band with an organic, softly undulating outline and rounded edges, standing upright on pale limestone.',
  earrings: 'The Sol Hoops: a pair of thick gold-tone hoop earrings with irregular, softly sculpted curves and visible posts, resting on pale textured stone.',
  necklace: 'The Pebble Necklace: a fine gold-tone chain arranged in an oval, with a small, rounded pebble-shaped pendant on pale textured stone.',
  bracelet: 'The River Bead Bracelet: a circle of tiny silver beads with one larger pearl bead at the top, resting on pale stone.',
  studs: 'The Seed Studs: a pair of round gold-tone stud earrings, each holding a small white pearl.',
  pendant: 'The Dewdrop Pendant: a smooth gold-tone teardrop hanging from a fine chain.',
  cuff: 'The Canopy Cuff: a thick, smooth open silver cuff bracelet curving like an arch.',
  gemring: 'The Moss Gem Ring: a smooth gold-tone band holding a faceted green lab-grown emerald.',
  stack: 'The Strata Stacking Rings: three slim gold-tone bands stacked together.',
  drops: 'The Fern Drop Earrings: a pair of long gold-tone teardrop earrings that hang from small hoops.',
  choker: 'The Sprout Choker: a fine silver chain with three small beads, worn close to the neck.',
};

export function viewerKeyAction(key: string) {
  switch (key) {
    case 'ArrowLeft': return 'left';
    case 'ArrowRight': return 'right';
    case 'ArrowUp': return 'up';
    case 'ArrowDown': return 'down';
    case '+': case '=': return 'zoom-in';
    case '-': case '_': return 'zoom-out';
    case 'Home': case 'r': case 'R': return 'reset';
    case ' ': return 'toggle';
    default: return null;
  }
}