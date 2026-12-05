import crypto from 'node:crypto';
import { normalizeKenyanPhone } from '../shared/catalog.js';
import { calculateOrderTotals } from '../shared/menuCatalog.js';
import {
  allowVirtualPayments,
  cleanText,
  formatKESServer,
  isValidEmail,
  isValidPhone,
  readJsonBody,
  requireMethod,
  sendJson,
  sendServerError,
} from './_lib/http.js';
import { requireAdmin } from './_lib/auth.js';
import {
  ConfigError,
  generateServerOrderRef,
  getFoodOrderByRef,
  insertFoodOrder,
  listAllFoodOrders,
  updateFoodOrderByRef,
} from './_lib/db.js';
import { sendFoodOrderNotifications } from './_lib/email.js';
import { getDarajaConfig, initiateDarajaStkPush } from './_lib/daraja.js';
import { enforceRateLimit } from './_lib/rateLimit.js';
import { getLiveCatalog } from './catalog.js';

const VALID_ORDER_STATUSES = [
  'Received',
  'Preparing',
  'Out for Delivery',
  'Ready for Pickup',
  'Delivered',
  'Cancelled',
];

const VALID_PAYMENT_STATUSES = [
  'Paid',
  'Pending Verification',
  'Pay on Delivery',
  'Awaiting Payment',
];

const WHATSAPP_PHONE = '254763645179';

function lastNineDigits(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  return digits.length >= 9 ? digits.slice(-9) : digits;
}

function buildOrderWhatsAppUrl(order) {
  const itemLines = (order.items || [])
    .map((item) => {
      const addonSummary =
        item.addons && item.addons.length > 0
          ? ` (+ ${item.addons.map((a) => a.name).join(', ')})`
          : '';
      const spiceSummary = item.spiceLevel ? ` [${item.spiceLevel}]` : '';
      return `• ${item.quantity}x ${item.name}${addonSummary}${spiceSummary} — ${formatKESServer(item.lineTotal)}`;
    })
    .join('\n');

  const fulfillmentLine =
    order.fulfillmentType === 'pickup'
      ? 'Fulfillment: Self Pickup (Nairobi Kitchen)'
      : `Delivery: ${order.deliveryZone}\nAddress: ${order.deliveryAddress}`;

  const msg = [
    `*DYNAMITE SIGNATURE FOOD ORDER*`,
    `Order Ref: *${order.ref}*`,
    `Customer: ${order.customerName} (${order.phone})`,
    fulfillmentLine,
    order.deliveryNotes ? `Notes: ${order.deliveryNotes}` : '',
    '',
    `*Items:*`,
    itemLines,
    '',
    `Subtotal: ${formatKESServer(order.subtotal)}`,
    `Delivery: ${order.deliveryFee > 0 ? formatKESServer(order.deliveryFee) : 'FREE'}`,
    `*Total: ${formatKESServer(order.totalAmount)}*`,
    `Payment: ${order.paymentMethod} (${order.paymentStatus})`,
    order.transactionRef ? `Transaction Ref: ${order.transactionRef}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  return `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(msg)}`;
}

export default async function handler(req, res) {
  if (!requireMethod(req, res, ['GET', 'POST', 'PATCH'])) return;

  if (
    req.method === 'POST' &&
    !(await enforceRateLimit(req, res, { namespace: 'food_orders', limit: 15, windowMs: 10 * 60_000 }))
  ) {
    return;
  }

  try {
    // =========================================================================
    // GET /api/orders?scope=admin (Admin) OR ?ref=DSO-...&phone=... (Public)
    // =========================================================================
    if (req.method === 'GET') {
      if (cleanText(req.query?.scope, 20) === 'admin') {
        const session = requireAdmin(req, res);
        if (!session) return;
        const orders = await listAllFoodOrders(250);
        sendJson(res, 200, { ok: true, orders });
        return;
      }

      if (
        !(await enforceRateLimit(req, res, {
          namespace: 'food_order_lookup',
          limit: 20,
          windowMs: 10 * 60_000,
        }))
      ) {
        return;
      }

      const ref = cleanText(req.query?.ref, 40).toUpperCase();
      const phone = cleanText(req.query?.phone, 40);
      if (!ref || !isValidPhone(phone)) {
        sendJson(res, 400, {
          ok: false,
          error: 'Order reference (e.g. DSO-2026-0001) and matching phone number are required.',
        });
        return;
      }

      const order = await getFoodOrderByRef(ref);
      if (!order || lastNineDigits(order.phone) !== lastNineDigits(phone)) {
        sendJson(res, 404, {
          ok: false,
          error: 'No food order found matching that reference and phone number.',
        });
        return;
      }

      sendJson(res, 200, { ok: true, order, whatsappUrl: buildOrderWhatsAppUrl(order) });
      return;
    }

    // =========================================================================
    // PATCH /api/orders (Admin Kitchen Status & Payment Verification)
    // =========================================================================
    if (req.method === 'PATCH') {
      const session = requireAdmin(req, res);
      if (!session) return;

      const body = await readJsonBody(req);
      const ref = cleanText(body.ref, 40).toUpperCase();
      const orderStatus = cleanText(body.orderStatus, 40);
      const paymentStatus = cleanText(body.paymentStatus, 40);

      if (!ref) {
        sendJson(res, 400, { ok: false, error: 'Order reference is required.' });
        return;
      }

      const patch = {};
      if (orderStatus) {
        if (!VALID_ORDER_STATUSES.includes(orderStatus)) {
          sendJson(res, 400, { ok: false, error: 'Invalid kitchen order status.' });
          return;
        }
        patch.order_status = orderStatus;
      }

      if (paymentStatus) {
        if (!VALID_PAYMENT_STATUSES.includes(paymentStatus)) {
          sendJson(res, 400, { ok: false, error: 'Invalid payment status.' });
          return;
        }
        patch.payment_status = paymentStatus;
      }

      if (Object.keys(patch).length === 0) {
        sendJson(res, 400, { ok: false, error: 'Provide an orderStatus or paymentStatus update.' });
        return;
      }

      const updated = await updateFoodOrderByRef(ref, patch);
      if (!updated) {
        sendJson(res, 404, { ok: false, error: 'Food order not found.' });
        return;
      }

      sendJson(res, 200, { ok: true, order: updated });
      return;
    }

    // =========================================================================
    // POST /api/orders — Authoritative Server-Priced Restaurant Order Creation
    // =========================================================================
    const body = await readJsonBody(req);

    // Honeypot anti-bot field
    if (cleanText(body.website, 100)) {
      sendJson(res, 400, { ok: false, error: 'Unable to validate order submission.' });
      return;
    }

    const fulfillmentType = body.fulfillmentType === 'pickup' ? 'pickup' : 'delivery';
    const deliveryZoneId = cleanText(body.deliveryZoneId, 60);
    const customerName = cleanText(body.customerName, 140);
    const phone = cleanText(body.phone, 40);
    const email = cleanText(body.email, 180);
    const deliveryAddress = cleanText(body.deliveryAddress, 260);
    const deliveryNotes = cleanText(body.deliveryNotes, 400);
    const paymentChoice = [
      'mpesa_stk',
      'mpesa_till',
      'bank_transfer',
      'pay_on_delivery',
      'whatsapp',
    ].includes(body.paymentChoice)
      ? body.paymentChoice
      : 'pay_on_delivery';
    const mpesaPhoneInput = cleanText(body.mpesaPhone || phone, 40);
    const mpesaCode = cleanText(body.mpesaCode, 24).toUpperCase();
    const bankReference = cleanText(body.bankReference, 40).toUpperCase();

    const { menuItems: liveMenuItems } = await getLiveCatalog();
    const totals = calculateOrderTotals({
      items: body.items,
      fulfillmentType,
      deliveryZoneId,
      menuItems: liveMenuItems,
    });

    if (totals.lineItems.length === 0 || totals.totalAmount < 1) {
      sendJson(res, 400, { ok: false, error: 'Your bag is empty. Add at least one dish to order.' });
      return;
    }
    if (customerName.length < 2) {
      sendJson(res, 400, { ok: false, error: 'Please enter your full name.' });
      return;
    }
    if (!isValidPhone(phone)) {
      sendJson(res, 400, { ok: false, error: 'Please enter a valid phone / WhatsApp number.' });
      return;
    }
    if (email && !isValidEmail(email)) {
      sendJson(res, 400, { ok: false, error: 'Please enter a valid email address or leave it blank.' });
      return;
    }
    if (fulfillmentType === 'delivery' && deliveryAddress.length < 4) {
      sendJson(res, 400, {
        ok: false,
        error: 'Please enter your delivery building, estate, or road address.',
      });
      return;
    }

    let paymentMethod =
      fulfillmentType === 'pickup' ? 'Pay on Pickup' : 'Pay on Delivery (M-Pesa / Cash)';
    let paymentStatus = 'Pay on Delivery';
    let transactionRef = '';
    let checkoutRequestId = '';
    let virtualTest = false;
    let pending = false;
    let paymentMessage = 'Order sent straight to Chef Daniel’s kitchen.';

    if (paymentChoice === 'mpesa_till') {
      if (!/^[A-Z0-9]{8,16}$/.test(mpesaCode)) {
        sendJson(res, 400, {
          ok: false,
          error: 'Please enter a valid M-Pesa confirmation code (e.g. UCD48K92LM).',
        });
        return;
      }
      paymentMethod = 'M-Pesa Till Number';
      paymentStatus = 'Pending Verification';
      transactionRef = mpesaCode;
      paymentMessage = 'Order received! Our cashier will verify your M-Pesa code momentarily.';
    } else if (paymentChoice === 'bank_transfer') {
      if (!/^[A-Z0-9-]{4,40}$/.test(bankReference)) {
        sendJson(res, 400, {
          ok: false,
          error: 'Please enter your Bank Transfer / PesaLink / EFT reference number (4–40 characters).',
        });
        return;
      }
      paymentMethod = 'Bank Account Transfer';
      paymentStatus = 'Pending Verification';
      transactionRef = bankReference;
      paymentMessage =
        'Order logged! Forward your official receipt or bank slip on WhatsApp below for priority dispatch.';
    } else if (paymentChoice === 'whatsapp') {
      paymentMethod = 'WhatsApp Concierge Order';
      paymentStatus = 'Pay on Delivery';
      paymentMessage = 'Order logged! Tap WhatsApp below to alert our kitchen team directly.';
    } else if (paymentChoice === 'mpesa_stk') {
      const normalizedMpesa = normalizeKenyanPhone(mpesaPhoneInput);
      if (!normalizedMpesa) {
        sendJson(res, 400, {
          ok: false,
          error: 'Please enter a valid Kenyan M-Pesa number (e.g. 0712 345 678).',
        });
        return;
      }

      const cfg = getDarajaConfig();
      if (!cfg) {
        if (!allowVirtualPayments()) {
          sendJson(res, 503, {
            ok: false,
            error:
              'M-Pesa STK Push is being finalized. Please choose Pay on Delivery / Pickup or M-Pesa Till.',
          });
          return;
        }
        const suffix = crypto.randomBytes(3).toString('hex').toUpperCase();
        transactionRef = `VTESTORD${suffix}`;
        checkoutRequestId = `VIRTUAL-${transactionRef}`;
        paymentMethod = 'M-Pesa STK Push (Virtual Test)';
        paymentStatus = 'Paid';
        virtualTest = true;
        paymentMessage =
          'Virtual test M-Pesa payment confirmed (staging only). Order sent to kitchen!';
      } else {
        const refPreview = await generateServerOrderRef();
        const stkResult = await initiateDarajaStkPush(cfg, {
          amountKES: totals.totalAmount,
          phone: normalizedMpesa,
          accountRef: refPreview,
          description: 'Food Order',
        });
        if (!stkResult.ok) {
          sendJson(res, 502, {
            ok: false,
            error:
              stkResult.stkJson?.errorMessage ||
              stkResult.stkJson?.ResponseDescription ||
              'Could not send M-Pesa prompt. Try Pay on Delivery or M-Pesa Till.',
          });
          return;
        }
        const { stkJson } = stkResult;

        const order = await insertFoodOrder({
          ref: refPreview,
          customer_name: customerName,
          phone,
          email,
          fulfillment_type: fulfillmentType,
          delivery_zone: totals.deliveryZone ? totals.deliveryZone.shortLabel : 'Self Pickup',
          delivery_address:
            fulfillmentType === 'pickup' ? 'Self Pickup — Nairobi Kitchen' : deliveryAddress,
          delivery_notes: deliveryNotes,
          items: totals.lineItems,
          subtotal: totals.subtotal,
          delivery_fee: totals.deliveryFee,
          total_amount: totals.totalAmount,
          payment_method: 'M-Pesa STK Push',
          payment_status: 'Awaiting Payment',
          transaction_ref: '',
          checkout_request_id: stkJson.CheckoutRequestID || '',
          order_status: 'Received',
        });

        sendJson(res, 201, {
          ok: true,
          order,
          pending: true,
          virtualTest: false,
          message: 'M-Pesa PIN prompt sent! Enter your PIN on your phone to confirm payment.',
          whatsappUrl: buildOrderWhatsAppUrl(order),
        });
        return;
      }
    }

    const ref = await generateServerOrderRef();
    const order = await insertFoodOrder({
      ref,
      customer_name: customerName,
      phone,
      email,
      fulfillment_type: fulfillmentType,
      delivery_zone: totals.deliveryZone ? totals.deliveryZone.shortLabel : 'Self Pickup',
      delivery_address:
        fulfillmentType === 'pickup' ? 'Self Pickup — Nairobi Kitchen' : deliveryAddress,
      delivery_notes: deliveryNotes,
      items: totals.lineItems,
      subtotal: totals.subtotal,
      delivery_fee: totals.deliveryFee,
      total_amount: totals.totalAmount,
      payment_method: paymentMethod,
      payment_status: paymentStatus,
      transaction_ref: transactionRef,
      checkout_request_id: checkoutRequestId,
      order_status: 'Received',
    });

    await sendFoodOrderNotifications(order, 'New Restaurant Food Order');

    sendJson(res, 201, {
      ok: true,
      order,
      pending,
      virtualTest,
      message: paymentMessage,
      whatsappUrl: buildOrderWhatsAppUrl(order),
    });
  } catch (err) {
    if (err instanceof ConfigError) {
      sendJson(res, err.statusCode, { ok: false, error: err.message });
      return;
    }
    if (err.message === 'INVALID_JSON' || err.message === 'PAYLOAD_TOO_LARGE') {
      sendJson(res, 400, { ok: false, error: 'Invalid order payload.' });
      return;
    }
    sendServerError(res, 'api/orders', err, 'Unable to process food order.');
  }
}

