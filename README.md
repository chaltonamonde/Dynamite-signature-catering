# DYNAMITE SIGNATURE CATERING & CULINARY EXPERIENCES

> **Exceptional Food. Explosive Experiences.**  
> Led by **Chef Daniel Evans** (Founder & Managing Director) — Nairobi, Kenya.  
> *"Eat Well. Live Well."*

A luxury, responsive React 19 + Tailwind CSS v4 web application with Vercel Serverless Functions (`/api/*`), Neon Serverless PostgreSQL (`$0/mo` via Vercel Storage), and Resend transactional email for Nairobi's premier catering, live BBQ, private chef, custom event hosting, and hospitality consultancy brand.

---

## Architecture Overview

- **Frontend:** React 19, Vite 8, React Router 7 (route-level `React.lazy` code splitting), Tailwind CSS v4, Lucide icons.
- **Shared Authoritative Catalog:** `shared/catalog.js` is imported by both `src/config/config.js` and `/api/*` so KES pricing, 9 services, 5 add-ons, and 50% deposit rules are strictly enforced on the server.
- **Serverless Backend (`/api/*`):**
  - `POST/GET /api/bookings` — server-validated bookings, quote requests, and email-matched receipt lookup.
  - `POST /api/contact` — validated, rate-limited & honeypot-protected contact inquiries persisted in PostgreSQL + Resend notifications.
  - `POST /api/payments/mpesa-stk`, `mpesa-callback`, `GET mpesa-status` — Safaricom Daraja STK Push with signed callback verification and status polling.
  - `POST /api/payments/mpesa-till` — Buy Goods Till confirmation code logging for finance verification.
  - `POST /api/payments/paypal-create`, `paypal-capture` — PayPal Orders v2 server create & capture.
  - `POST /api/payments/bank-proof` — validated ≤ 3 MB PDF/PNG/JPG/WEBP proof upload to private Supabase Storage.
  - `POST /api/admin/login`, `logout`, `GET session`, `GET/PATCH bookings` — HTTP-only signed cookie admin authentication & live payment verification.
  - `GET /api/health` — uptime and integration readiness probe (booleans only).

---

## Local Development

```bash
# 1. Install dependencies
npm install

# 2. Copy environment template and fill values (ignored by git)
cp .env.example .env.local

# 3. Run frontend dev server (or `vercel dev` to run /api/* locally)
npm run dev

# 4. Lint & build production bundle
npm run lint
npm run build
```

---

## Production Setup Checklist (Vercel + Neon Postgres + Resend)

1. **Free Neon Postgres Database (`$0/mo`, inside Vercel):**
   - Open **Vercel Dashboard → Storage → Create Database → Neon (Free)** and connect it to `dynamite-signature-catering`.
   - Vercel automatically injects `DATABASE_URL`, and `api/_lib/db.js` automatically creates all tables (`bookings`, `payment_events`, `inquiries`, `payment_proofs`) on first request! (Reference schema also available in `db/schema.sql`.)
2. **Vercel Environment Variables:**
   - Configure all server & public `VITE_*` variables listed in `.env.example` inside **Vercel Project Settings → Environment Variables** (`ADMIN_*`, `RESEND_API_KEY`, `MPESA_*`, `PAYPAL_*`, `VITE_MPESA_TILL_NUMBER`, `VITE_BANK_*`, `VITE_SOCIAL_*`).
3. **Brand Photography & Custom Domain:**
   - Replace the Unsplash photography URLs in `src/config/config.js` and `shared/catalog.js` with official Dynamite Signature photos.
   - Connect your custom domain in Vercel and update `VITE_SITE_URL`, `public/robots.txt`, `public/sitemap.xml`, and `index.html`.
