# Ako Whakautu

Academy registration, card payments, fee tracking and an AI assistant.
Built with Next.js, PostgreSQL, Prisma, Stripe Checkout and Google Gemini.

## Requirements
Node.js 24 LTS, a PostgreSQL database, a Stripe account and a Gemini API key.

## Setup
1. Copy `.env.example` to `.env` and fill in the values.
2. Install: `npm install`
3. Create the tables: `npx prisma migrate deploy`
4. Create the owner login: `npm run seed`
5. Build and start: `npm run build`, then `npm start`

## Settings
| Name | Meaning |
|---|---|
| DATABASE_URL | PostgreSQL connection string |
| AUTH_SECRET | Random text, 32+ characters |
| ADMIN_EMAIL, ADMIN_PASSWORD | Owner login (password 12+ characters) |
| APP_URL | Public site address, no slash at the end |
| STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET | From your Stripe account |
| GEMINI_API_KEY, GEMINI_MODEL | From Google AI Studio |

Stripe and Gemini keys can also be saved in Admin > Settings.
Changing AUTH_SECRET means re-entering saved keys and resending payment links.

## Stripe webhook
Add an endpoint `https://YOUR-SITE/api/stripe/webhook` with the events
`checkout.session.completed` and `checkout.session.async_payment_succeeded`,
then copy its signing secret.

## Notes
- Use HTTPS in production.
- Do not put personal data in the AI assistant notes.
- Login and assistant rate limits assume a single server instance.
- Back up the database regularly.