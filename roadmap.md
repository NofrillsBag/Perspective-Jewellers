# Storefront roadmap
- [x] Improve viewer keyboard controls, touch gestures, and descriptive product text; verify interactions.
- [x] Create earthy Z-format jewelry landing page with generated product photography.
- [x] Add interactive panoramic model viewer and product exploration.
- [x] Verify page, model interactions, and small-screen layout.
- [x] Rename to Perspective Jewellers; add dark mode, materials/certificates guide, mock login, suggest button, engraving preview, mock checkout, and /business (360° shirt demo) route.
- [x] Add /catalogue with eco details, sample certifications and GEO/SEO copy per product; 8 new jewellery pieces with 3D viewers; fuller mock payment (card validation, decline test card, wallet, promo); /business demo switched to jewellery; shorter home page.
- [x] Add /login (email), /account (orders + simulated order emails), /policies, test-mode checkout that accepts any payment and creates a mock confirmation email, product specs (metal, stone, finish, sizing, care, shipping) and sample certificates.
- [x] Real order confirmation emails via Gmail (nodemailer) server function in src/lib, with server-side validation and price recompute; address map check; footer social links.
- [x] Stripe Checkout card payments (server-created session, verified on return), Gmail confirmation after paid order, demo payment wording removed.
