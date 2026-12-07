// Sample store policies for the concept storefront. Not legal advice: have them reviewed before a real launch.

export const SHIPPING = {
  handling: 'Orders ship within 2 business days.',
  canada: '3 to 6 business days',
  usa: '5 to 8 business days',
  world: '7 to 14 business days',
  express: '1 to 2 business days after dispatch (Canada)',
};

/** One-line shipping note shown on every product. */
export const shippingLine = `Ships in 2 business days. Canada ${SHIPPING.canada}, USA ${SHIPPING.usa}, worldwide ${SHIPPING.world}.`;

export type PolicySection = { id: string; title: string; summary: string; points: string[] };

export const policySections: PolicySection[] = [
  {
    id: 'shipping', title: 'Shipping & delivery', summary: 'How long it takes and what it costs.',
    points: [
      SHIPPING.handling,
      `Standard shipping is free: Canada ${SHIPPING.canada}, USA ${SHIPPING.usa}, worldwide ${SHIPPING.world}.`,
      `Express shipping is $18: ${SHIPPING.express}.`,
      'Engraved pieces take 2 extra business days because each one is made to order.',
      'You get a tracking link by email once your order is dispatched.',
      'Customers are responsible for any import duties or taxes charged by their country.',
    ],
  },
  {
    id: 'returns', title: 'Returns & refunds', summary: '30 days to change your mind.',
    points: [
      'You can return unworn pieces within 30 days of delivery for a full refund of the item price.',
      'Engraved and custom pieces cannot be returned unless they arrive damaged or faulty.',
      'To start a return, email us your order number. We send a prepaid label within 1 business day (Canada and USA).',
      'Refunds go back to the original payment method within 5 to 7 business days of us receiving the piece.',
      'Rings can be exchanged once for a different size at no cost within 30 days.',
    ],
  },
  {
    id: 'care', title: 'Care & warranty', summary: 'Keep your jewellery looking new.',
    points: [
      'Take pieces off before swimming, showering, exercise, and when using perfume or cleaning products.',
      'Wipe with a soft dry cloth after wearing and store each piece separately in the pouch provided.',
      'Silver naturally tarnishes. A silver polishing cloth removes it. Gold vermeil should only be wiped, never scrubbed.',
      'Every piece has a 1-year warranty against manufacturing faults. It does not cover loss, damage from wear, or tarnish.',
      'We offer low-cost repairs and re-polishing so your piece lasts longer.',
    ],
  },
  {
    id: 'privacy', title: 'Privacy', summary: 'What we collect and why.',
    points: [
      'We only ask for what we need: your email, delivery address and order details.',
      'In this demo, your login email, orders and emails are saved only in your own browser. Nothing is sent to a server.',
      'A real store would use your email to send order updates, and would only send marketing if you opt in.',
      'We never sell your personal data. You can ask us to delete your data at any time.',
      'Payments would be handled by a secure payment provider. We would never store full card numbers.',
    ],
  },
  {
    id: 'terms', title: 'Terms of sale', summary: 'The basics of buying from us.',
    points: [
      'Prices are in Canadian dollars. Tax is calculated at checkout.',
      'An order is confirmed when you receive our confirmation email. We may cancel an order if an item is out of stock or a price was shown in error, and we will refund you in full.',
      'Product images are illustrations or samples and colours may vary slightly between screens.',
      'This storefront is a school project. Products, prices, certifications and payments are samples and nothing you order here will be shipped.',
    ],
  },
  {
    id: 'sustainability', title: 'Sustainability claims', summary: 'How we describe our materials.',
    points: [
      'We describe materials plainly, for example "recycled sterling silver", and avoid vague words like "green".',
      'Certifications shown on pieces are samples. A real launch would only show a certification we can verify and link to.',
      'Lab-grown stones come with a grading report. Cultured pearls are grown on pearl farms, not mined.',
    ],
  },
];
