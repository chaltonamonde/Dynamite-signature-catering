# DYNAMITE SIGNATURE CATERING & CULINARY EXPERIENCES

> **Exceptional Food. Explosive Experiences.**  
> Led by **Chef Daniel Evans** (Founder & Managing Director) — Nairobi, Kenya.  
> *"Eat Well. Live Well."*

A luxury, mobile-first React 19 + Tailwind CSS v4 web application with Vercel Serverless Functions (`/api/*`), Neon Serverless PostgreSQL, live restaurant food ordering, event booking & KES estimation, and a standalone private Executive Admin Studio (`/chef-portal`) with auto-saving Food Menu & Services CMS.

---

## Architecture Overview

- **Multi-Page Vite Build:**
  - `index.html` → Public customer website (`/`, `/order`, `/services`, `/booking`, `/checkout`, `/gallery`, `/about`, `/contact`, `/track`, `/privacy`, `/terms`).
  - `portal.html` → Standalone private **Executive Admin Studio** served at `/chef-portal` (`X-Robots-Tag: noindex, nofollow, noarchive`, zero public storefront chrome).
- **Shared Authoritative Catalogs:** `shared/catalog.js` (9 catering services, 5 add-ons, 50% deposit rules) and `shared/menuCatalog.js` (14+ restaurant dishes, delivery zones) are shared by client and server, overridden dynamically by Admin Studio edits saved in Neon Postgres (`site_catalog` & `media_assets`).
- **Serverless Backend (`/api/*`):**
  - `GET/POST/PUT /api/catalog` — live food menu & services CMS + binary magic-byte validated photo uploads (`/api/catalog?media=<id>`).
  - `GET/POST /api/bookings` — authoritative server-priced catering bookings, quote requests, and email-matched receipt lookup.
  - `GET/POST/PATCH /api/orders` — online restaurant food ordering, public phone-matched live tracker, and Admin kitchen progression.
  - `POST /api/contact` — validated, rate-limited, honeypot-protected contact inquiries persisted in Postgres + Resend email notifications.
  - `POST /api/payments/mpesa-stk`, `mpesa-callback`, `GET mpesa-status`, `POST mpesa-till` — Safaricom Daraja STK Push (Paybill or Buy Goods), idempotent callback verification for both bookings & food orders, and Buy Goods Till submission.
  - `POST /api/payments/paypal-create`, `paypal-capture` — PayPal Orders v2 create & idempotent capture.
  - `POST /api/payments/bank-proof` — magic-byte validated ≤ 3 MB PDF/PNG/JPG/WEBP proof upload stored in Neon Postgres `payment_proofs`.
  - `POST /api/admin/login`, `logout`, `GET session`, `GET/PATCH bookings`, `GET/PATCH inquiries`, `GET proof` — salted `scrypt` auth, HMAC-SHA256 `HttpOnly` cookie, and same-origin CSRF enforcement.
  - `GET /api/health` — live uptime, database reachability (`SELECT 1`), and integration readiness probe (booleans only).

---

## Local Development & Verification

```bash
# 1. Install dependencies
npm install

# 2. Copy environment template and fill values (ignored by git)
cp .env.example .env.local

# 3. Run frontend dev server (serves / and /chef-portal)
npm run dev

# 4. Run lint, automated smoke tests, and production build
npm run lint
npm test
npm run build

# 5. Optional: run live production probe
npm test -- --live
```

---

## Operations & Deployment

See [docs/RUNBOOK.md](docs/RUNBOOK.md) for Vercel environment setup, Neon staging branch separation, Point-in-Time Recovery backups, rollback steps, and Daraja Go-Live verification.
