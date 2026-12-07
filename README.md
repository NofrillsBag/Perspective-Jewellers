# Earth & Elegance

Can you generate me a landing page for an E-commerce site that sells; jewelry that adheres to environmental standards, transparency (education, reciprocity, charity, social well being of factory workers), and has a cool techy view model tool that allows you to do panoramic views of products. Make the colours earthy, the theme a maybe offwhite predominant colour, olive green accents/dark brown to sell that earthy vibe. Follow the Z-format; generate of find mock images for the product views.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/fcb634ff-4379-5443-9178-c30632c133e2).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Order confirmation emails (real, via Gmail)

After a verified Stripe payment, the server sends the confirmation from a Gmail account using nodemailer (`src/lib/mailer.server.ts`).

1. On the Gmail account, turn on 2-Step Verification, then create an App password at https://myaccount.google.com/apppasswords.
2. Locally: copy `.env.example` to `.env.local`, fill in `GMAIL_USER` and `GMAIL_APP_PASSWORD`, run `npm install`, then restart `npm run dev`.
3. On Vercel: add `GMAIL_USER`, `GMAIL_APP_PASSWORD` and `SITE_URL` under Settings, Environment Variables, then redeploy.

Gmail allows roughly 500 emails a day, and messages come from the Gmail address itself.
Without these variables the site still works: checkout shows a preview email and saves it to the account page instead.
The server validates all input, recomputes prices from the catalogue, escapes all text in the HTML email, and rate-limits each recipient.

## Card payments (Stripe Checkout)

Checkout sends the shopper to Stripe's hosted payment page (`src/lib/stripe.functions.ts`, `src/lib/stripe.server.ts`).
Prices are recomputed on the server from the catalogue, and the order is only saved and emailed after the server confirms with Stripe that it was paid.

1. Create a Stripe account and copy the **test** secret key (`sk_test_...`) from Developers, API keys.
2. Add `STRIPE_SECRET_KEY` to `.env.local` (local) and to Vercel Environment Variables (live), then restart or redeploy.
3. Test with card `4242 4242 4242 4242`, any future expiry and any 3-digit CVC. Use `4000 0000 0000 9995` to see a decline.
4. To take real payments, activate your Stripe account and replace the key with the live one (`sk_live_...`). The "test mode" notes disappear automatically.

Without `STRIPE_SECRET_KEY`, checkout still completes: it records the order without taking payment.
