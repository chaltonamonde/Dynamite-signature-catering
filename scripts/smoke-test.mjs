import assert from 'node:assert/strict';
import fs from 'node:fs';
import { calculateAuthoritativeTotals, SERVICES_CATALOG } from '../shared/catalog.js';
import { calculateOrderTotals, MENU_ITEMS } from '../shared/menuCatalog.js';
import { allowVirtualPayments, detectFileMagicType } from '../api/_lib/http.js';
import { buildDarajaStkPayload, getDarajaConfig } from '../api/_lib/daraja.js';

async function runUnitChecks() {
  // 1. Live Service Catalog override pricing
  const customServices = SERVICES_CATALOG.map((s, idx) =>
    idx === 0 ? { ...s, startingPrice: 4500, pricingModel: 'per_guest' } : s
  );
  const bookingTotals = calculateAuthoritativeTotals({
    selectedServiceIds: [customServices[0].id],
    selectedExtraIds: [],
    guests: 40,
    servicesCatalog: customServices,
  });
  assert.equal(bookingTotals.servicesSubtotal, 4500 * 40);
  assert.equal(bookingTotals.depositAmount, Math.round(4500 * 40 * 0.5));

  // 2. Live Food Menu override & newly created dish pricing
  const customMenu = [
    ...MENU_ITEMS.map((m, idx) => (idx === 0 ? { ...m, price: 2950 } : m)),
    {
      id: 'dish-smoke-custom',
      name: 'Smoke Test Coastal Prawns',
      category: 'Signature Plates',
      price: 3400,
      image: '/api/catalog?media=test123',
      addonIds: [],
    },
  ];
  const orderTotals = calculateOrderTotals({
    items: [
      { itemId: customMenu[0].id, quantity: 2, addonIds: [] },
      { itemId: 'dish-smoke-custom', quantity: 1, addonIds: [] },
    ],
    fulfillmentType: 'pickup',
    deliveryZoneId: 'westlands',
    menuItems: customMenu,
  });
  assert.equal(orderTotals.subtotal, 2950 * 2 + 3400);
  assert.equal(orderTotals.deliveryFee, 0);

  // 3. Binary Magic-Byte Upload Verification
  assert.equal(
    detectFileMagicType(Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0])),
    'image/jpeg'
  );
  assert.equal(
    detectFileMagicType(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0])),
    'image/png'
  );
  assert.equal(detectFileMagicType(Buffer.from('%PDF-1.7\n1 0 obj\n')), 'application/pdf');
  assert.equal(
    detectFileMagicType(Buffer.from('RIFF\x00\x00\x00\x00WEBP\x00\x00')),
    'image/webp'
  );
  assert.equal(detectFileMagicType(Buffer.from('<html><script>alert(1)</script></html>')), null);

  // 4. Virtual payment production safety guard
  const prevEnv = process.env.VERCEL_ENV;
  const prevFlag = process.env.ALLOW_VIRTUAL_PAYMENTS;
  process.env.VERCEL_ENV = 'production';
  process.env.ALLOW_VIRTUAL_PAYMENTS = 'true';
  assert.equal(allowVirtualPayments(), false, 'Virtual payments MUST be blocked in production');
  process.env.VERCEL_ENV = 'preview';
  assert.equal(allowVirtualPayments(), true);
  process.env.ALLOW_VIRTUAL_PAYMENTS = 'false';
  assert.equal(allowVirtualPayments(), false);
  if (prevEnv === undefined) delete process.env.VERCEL_ENV;
  else process.env.VERCEL_ENV = prevEnv;
  if (prevFlag === undefined) delete process.env.ALLOW_VIRTUAL_PAYMENTS;
  else process.env.ALLOW_VIRTUAL_PAYMENTS = prevFlag;

  // 5. Daraja STK Push Buy Goods Till configuration & payload checks
  const tillCfg = getDarajaConfig({
    MPESA_ENV: 'production',
    MPESA_CONSUMER_KEY: 'key',
    MPESA_CONSUMER_SECRET: 'secret',
    MPESA_SHORTCODE: '8001234',
    VITE_MPESA_TILL_NUMBER: '4123456',
    MPESA_PASSKEY: 'passkey123',
    MPESA_CALLBACK_URL: 'https://example.com/api/payments/mpesa-callback',
    MPESA_CALLBACK_SECRET: 'tok',
  });
  assert.ok(tillCfg);
  assert.equal(tillCfg.transactionType, 'CustomerBuyGoodsOnline');
  assert.equal(tillCfg.shortcode, '8001234');
  assert.equal(tillCfg.partyB, '4123456');
  assert.equal(tillCfg.baseUrl, 'https://api.safaricom.co.ke');

  const tillPayload = buildDarajaStkPayload(tillCfg, {
    amountKES: 1500.4,
    phone: '254712345678',
    accountRef: 'DSC-2026-0001',
    description: 'Dynamite Catering Payment',
    timestamp: '20261204180000',
  });
  assert.equal(tillPayload.BusinessShortCode, '8001234');
  assert.equal(tillPayload.PartyB, '4123456');
  assert.equal(tillPayload.TransactionType, 'CustomerBuyGoodsOnline');
  assert.equal(tillPayload.Amount, 1500);
  assert.equal(
    tillPayload.Password,
    Buffer.from('8001234passkey12320261204180000').toString('base64')
  );
  assert.ok(tillPayload.AccountReference.length <= 12);
  assert.equal(tillPayload.AccountReference, 'DSC20260001');
  assert.ok(tillPayload.TransactionDesc.length <= 13);

  const tillOnlyCfg = getDarajaConfig({
    MPESA_CONSUMER_KEY: 'key',
    MPESA_CONSUMER_SECRET: 'secret',
    MPESA_TILL_NUMBER: '4123456',
    MPESA_PASSKEY: 'passkey123',
    MPESA_CALLBACK_URL: 'https://example.com/api/payments/mpesa-callback',
    MPESA_CALLBACK_SECRET: 'tok',
  });
  assert.ok(tillOnlyCfg);
  assert.equal(tillOnlyCfg.transactionType, 'CustomerBuyGoodsOnline');
  assert.equal(tillOnlyCfg.shortcode, '4123456');
  assert.equal(tillOnlyCfg.partyB, '4123456');

  const paybillOverrideCfg = getDarajaConfig({
    MPESA_CONSUMER_KEY: 'key',
    MPESA_CONSUMER_SECRET: 'secret',
    MPESA_SHORTCODE: '174379',
    MPESA_TRANSACTION_TYPE: 'CustomerPayBillOnline',
    VITE_MPESA_TILL_NUMBER: '4123456',
    MPESA_PASSKEY: 'passkey123',
    MPESA_CALLBACK_URL: 'https://example.com/api/payments/mpesa-callback',
    MPESA_CALLBACK_SECRET: 'tok',
  });
  assert.ok(paybillOverrideCfg);
  assert.equal(paybillOverrideCfg.transactionType, 'CustomerPayBillOnline');
  assert.equal(paybillOverrideCfg.partyB, '174379');

  // 6. Verify built bundles if dist exists
  if (fs.existsSync('dist/index.html') && fs.existsSync('dist/portal.html')) {
    const idxHtml = fs.readFileSync('dist/index.html', 'utf8');
    const portalHtml = fs.readFileSync('dist/portal.html', 'utf8');
    assert.equal(idxHtml.includes('portal-'), false, 'index.html must not bundle portal');
    assert.equal(portalHtml.includes('portal-'), true, 'portal.html must load portal bundle');
  }

  console.log('UNIT_SMOKE_TESTS_PASSED');
}

async function runLiveChecks(baseUrl) {
  const get = async (p) => fetch(`${baseUrl}${p}`);

  const healthRes = await get('/api/health');
  const health = await healthRes.json();
  assert.equal(healthRes.status, 200);
  assert.equal(health.ok, true);
  assert.equal(health.configured.virtualPaymentsAllowed, false);

  const portalRes = await get('/chef-portal');
  assert.equal(portalRes.status, 200);
  assert.match(portalRes.headers.get('x-robots-tag') || '', /noindex/i);

  const unauthAdmin = await get('/api/admin/bookings');
  assert.equal(unauthAdmin.status, 401);

  const unauthCatalogPut = await fetch(`${baseUrl}/api/catalog`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Origin: 'https://evil.example' },
    body: JSON.stringify({ target: 'menu_items', items: [] }),
  });
  assert.equal(unauthCatalogPut.status, 403, 'Cross-origin admin mutation must be rejected');

  const virtualOrderAttempt = await fetch(`${baseUrl}/api/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      items: [{ itemId: MENU_ITEMS[0].id, quantity: 1 }],
      customerName: 'Smoke Guard Test',
      phone: '0712345678',
      fulfillmentType: 'pickup',
      paymentChoice: 'mpesa_stk',
    }),
  });
  if (!health.configured.mpesaStk) {
    assert.equal(
      virtualOrderAttempt.status,
      503,
      'Unconfigured live M-Pesa STK must return 503 instead of fake Paid'
    );
  }

  console.log('LIVE_SMOKE_TESTS_PASSED', { baseUrl, configured: health.configured });
}

await runUnitChecks();

if (process.argv.includes('--live')) {
  const baseUrl = (
    process.env.SMOKE_URL || 'https://dynamite-signature-catering.vercel.app'
  ).replace(/\/+$/, '');
  await runLiveChecks(baseUrl);
}

