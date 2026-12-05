# Operations & Release Runbook — Dynamite Signature Catering

## 1. Environments & Database Separation
- **Production (`main` branch):** Connected to the primary Neon Postgres `main` branch via `DATABASE_URL` (Production env).
- **Preview / Staging (PRs & feature branches):** Create a dedicated `preview` branch in Neon Dashboard and assign its connection string to **Vercel → Project Settings → Environment Variables → Preview** so test bookings never mix with live customer data.
- **Virtual Payment Testing:** Strictly blocked whenever `VERCEL_ENV=production`. Set `ALLOW_VIRTUAL_PAYMENTS=true` only in Preview or `.env.local` for non-production end-to-end payment tests.

## 2. Backups & Point-in-Time Recovery (Neon Postgres)
1. Neon retains automated Point-in-Time Recovery (PITR) history on your project branch (check retention window in Neon Dashboard → Project Settings → Storage/History).
2. **Weekly Financial Export:** Sign into `/chef-portal` → **Company Collections** → click **Export CSV Statement** and archive the monthly reconciliation sheet in Google Drive / accounting storage.
3. **Emergency Restore:** In Neon Console → **Branches → Restore**, create a branch from a timestamp prior to the incident, verify row counts (`bookings`, `food_orders`, `site_catalog`, `media_assets`), and switch `DATABASE_URL` or promote the restored branch.

## 3. Instant Rollback Procedure (Vercel)
If a new deployment introduces a bug:
1. Open **Vercel Dashboard → `dynamite-signature-catering` → Deployments**.
2. Locate the last known-good `READY` production deployment.
3. Click **`...` → Promote to Production** (instant atomic rollback in < 5 seconds).
4. Alternatively via CLI: `vercel rollback` or `git revert <bad-commit> && git push origin main`.

## 4. Safaricom Daraja Credential Rotation & Switch (Sandbox → Live)
1. Complete Safaricom Go-Live on https://developer.safaricom.co.ke for your business Buy Goods Till (or Paybill).
2. In Vercel **Production** Environment Variables, set:
   - `MPESA_ENV=production`
   - `MPESA_CONSUMER_KEY`, `MPESA_CONSUMER_SECRET`, `MPESA_PASSKEY`
   - `MPESA_SHORTCODE` (your Store / Head Office number from the M-Pesa Portal; if omitted, falls back to your Till number)
   - `MPESA_TRANSACTION_TYPE=CustomerBuyGoodsOnline` (default; sends STK Push funds directly to your Buy Goods Till)
   - `MPESA_PARTY_B` (or `MPESA_TILL_NUMBER` / `VITE_MPESA_TILL_NUMBER` — your Buy Goods Till number receiving the money)
   - `MPESA_CALLBACK_URL=https://<your-domain>/api/payments/mpesa-callback`
   - `MPESA_CALLBACK_SECRET=<48-byte random hex>`
   - `VITE_MPESA_TILL_NUMBER=<your public Buy Goods Till>`
3. Redeploy production (`vercel --prod`), verify `GET /api/health` shows `mpesaStk: true`, `mpesaStkToTill: true` & `mpesaTill: true`, then execute one real KES 10 live test order and verify it flips to `Paid` automatically in `/chef-portal`.

## 5. Health Check & Monitoring
- Monitor `GET https://<your-domain>/api/health` every 5 minutes using UptimeRobot or BetterStack.
- Alert on HTTP `!= 200` or `"databaseReachable": false`.

