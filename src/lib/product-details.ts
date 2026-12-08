import type { ProductId } from '@/lib/products';

/** What shoppers asked for: metal, stone, finish, sizing and care for each piece. */
export type ProductDetail = { metal: string; stone: string; finish: string; sizing: string; care: string[] };

const vermeilCare = ['Remove before water, sleep and exercise', 'Wipe with a soft dry cloth. Do not scrub', 'Keep in the pouch away from perfume'];
const silverCare = ['Remove before swimming and cleaning', 'Polish with a silver cloth to remove tarnish', 'Store in the anti-tarnish pouch'];

const vermeil = '925 recycled sterling silver with a 2.5 micron 18k gold layer (gold over silver)';
const silver = '925 recycled sterling silver';
const ringSizing = 'US/CA sizes 5 to 9 including half sizes. Free size exchange within 30 days. Use our printable ring sizer or measure a ring you own.';

export const productDetails: Record<ProductId, ProductDetail> = {
  ring: { metal: vermeil, stone: 'None', finish: 'High polish', sizing: ringSizing, care: vermeilCare },
  earrings: { metal: vermeil, stone: 'None', finish: 'High polish', sizing: 'Hoops are 28 mm across and 4 mm thick. Nickel-free posts with a secure back.', care: vermeilCare },
  necklace: { metal: vermeil, stone: 'None', finish: 'Polished chain, matte pebble', sizing: 'Chain is 45 cm (18 in) with a 5 cm extender, so it fits 40 to 50 cm.', care: vermeilCare },
  bracelet: { metal: silver, stone: 'One cultured freshwater pearl (6 mm)', finish: 'Bright polish', sizing: '17 cm (6.7 in) with a 3 cm extender. Fits wrists 14 to 19 cm.', care: silverCare },
  studs: { metal: vermeil, stone: 'Cultured freshwater pearls (6 mm)', finish: 'High polish', sizing: 'Studs are 10 mm across including the frame. Hypoallergenic posts.', care: vermeilCare },
  pendant: { metal: 'Fairmined-certified gold layer over recycled sterling silver', stone: 'None', finish: 'Mirror polish', sizing: 'Drop is 22 mm tall. Chain is 45 cm (18 in) with a 5 cm extender.', care: vermeilCare },
  cuff: { metal: silver, stone: 'None', finish: 'Satin brushed', sizing: 'One adjustable size. Opening is 25 mm and fits wrists 14 to 18 cm. Gently squeeze to adjust.', care: silverCare },
  gemring: { metal: vermeil, stone: 'Lab-grown emerald, 6 mm, with grading report', finish: 'High polish band, faceted stone', sizing: ringSizing, care: [...vermeilCare, 'Clean the stone with a soft brush and mild soap'] },
  stack: { metal: vermeil, stone: 'None', finish: 'Polished, brushed and hammered', sizing: `Set of three bands, each 1.5 to 2 mm wide. ${ringSizing}`, care: vermeilCare },
  drops: { metal: vermeil, stone: 'None', finish: 'High polish', sizing: 'Drop length is 45 mm. Nickel-free ear wires.', care: vermeilCare },
  choker: { metal: silver, stone: 'Cultured freshwater pearl (4 mm) and two silver beads', finish: 'Bright polish', sizing: '35 cm (14 in) with a 6 cm extender, so it fits 33 to 41 cm.', care: silverCare },
};
