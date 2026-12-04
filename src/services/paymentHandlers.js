/**
 * ============================================================================
 * PRODUCTION API CLIENT — BOOKINGS, PAYMENTS, CONTACT & ADMIN AUTH
 * ============================================================================
 * Communicates strictly with Vercel Serverless Functions under /api/*.
 * Never fakes payments or fabricates booking references on the client.
 */

import { normalizeKenyanPhone } from '../../shared/catalog.js';
import { SITE_CONFIG, formatKES, formatUSDFromKES, getBalanceDueDate } from '../config/config';

export { normalizeKenyanPhone };

async function apiRequest(url, options = {}) {
  try {
    const res = await fetch(url, {
      credentials: 'same-origin',
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
      ...options,
    });

    const contentType = res.headers.get('content-type') || '';
    let data = null;
    if (contentType.includes('application/json')) {
      data = await res.json();
    } else {
      const text = await res.text();
      return {
        ok: false,
        status: res.status,
        error:
          res.status === 404
            ? 'Backend API endpoint not reachable in this static preview. Deploy on Vercel or run `vercel dev`.'
            : `Unexpected server response (${res.status}): ${text.slice(0, 80)}`,
      };
    }

    if (!res.ok || data?.ok === false) {
      return {
        ok: false,
        status: res.status,
        error: data?.error || `Request failed (${res.status}).`,
        ...data,
      };
    }

    return { ok: true, status: res.status, ...data };
  } catch {
    return {
      ok: false,
      status: 0,
      error:
        'Could not connect to the booking server. Check your internet connection or contact us directly on WhatsApp (+254 763 645 179).',
    };
  }
}

/**
 * 0. LIVE GATEWAY STATUS CHECK (Determines Live vs Virtual Test Mode)
 */
export async function fetchGatewayStatus() {
  return apiRequest('/api/health', { method: 'GET' });
}

/**
 * 1. CREATE AUTHORITATIVE SERVER-PRICED BOOKING OR QUOTE REQUEST
 */
export async function createServerBooking(draft, paymentPlan = 'half') {
  return apiRequest('/api/bookings', {
    method: 'POST',
    body: JSON.stringify({
      selectedServiceIds: draft.selectedServiceIds,
      selectedExtraIds: draft.selectedExtraIds,
      eventOccasion: draft.eventOccasion,
      eventDate: draft.eventDate,
      eventTime: draft.eventTime,
      venue: draft.venue,
      guests: draft.guests,
      dietary: draft.dietary,
      specialRequests: draft.specialRequests,
      clientName: draft.clientName,
      phone: draft.phone,
      email: draft.email,
      paymentPlan,
    }),
  });
}

/**
 * 1B. PUBLIC SELF-SERVICE BOOKING TRACKER LOOKUP (Ref + Matching Email)
 */
export async function lookupPublicBooking(ref, email) {
  const cleanRef = String(ref || '').trim().toUpperCase();
  const cleanEmail = String(email || '').trim().toLowerCase();
  if (!cleanRef || !cleanEmail) {
    return { ok: false, error: 'Please enter both your Booking Reference and Email address.' };
  }
  return apiRequest(
    `/api/bookings?ref=${encodeURIComponent(cleanRef)}&email=${encodeURIComponent(cleanEmail)}`,
    { method: 'GET' }
  );
}

/**
 * 2. M-PESA DARAJA STK PUSH + REAL CALLBACK STATUS POLLING
 */
export async function initiateMpesaStkPush({ bookingRef, email, phone, paymentPlan }) {
  const normalizedPhone = normalizeKenyanPhone(phone);
  if (!normalizedPhone) {
    return {
      ok: false,
      error: 'Please enter a valid Kenyan M-Pesa number (e.g., 0712 345 678 or 254712345678).',
    };
  }

  return apiRequest('/api/payments/mpesa-stk', {
    method: 'POST',
    body: JSON.stringify({
      bookingRef,
      email,
      phone: normalizedPhone,
      paymentPlan,
    }),
  });
}

export async function pollMpesaStkStatus({
  bookingRef,
  checkoutRequestId,
  maxWaitMs = 45000,
  intervalMs = 2500,
  onTick = null,
  shouldAbort = null,
}) {
  const started = Date.now();
  while (Date.now() - started < maxWaitMs) {
    if (typeof shouldAbort === 'function' && shouldAbort()) {
      return { ok: false, state: 'aborted', error: '' };
    }
    if (typeof onTick === 'function') {
      const elapsed = Date.now() - started;
      const remainingSeconds = Math.max(0, Math.ceil((maxWaitMs - elapsed) / 1000));
      onTick({ elapsedMs: elapsed, remainingSeconds, maxWaitMs });
    }
    await new Promise((resolve) => setTimeout(resolve, intervalMs));
    if (typeof shouldAbort === 'function' && shouldAbort()) {
      return { ok: false, state: 'aborted', error: '' };
    }
    const res = await apiRequest(
      `/api/payments/mpesa-status?bookingRef=${encodeURIComponent(bookingRef)}&checkoutRequestId=${encodeURIComponent(checkoutRequestId)}`,
      { method: 'GET' }
    );
    if (!res.ok) return res;
    if (res.state === 'confirmed') {
      return { ok: true, state: 'confirmed', booking: res.booking, order: res.order };
    }
    if (res.state === 'failed') {
      return {
        ok: false,
        state: 'failed',
        error: res.error || 'M-Pesa payment was cancelled or declined.',
      };
    }
  }

  return {
    ok: false,
    state: 'timeout',
    error:
      'We did not receive an M-Pesa confirmation within 45 seconds. If M-Pesa deducted the amount, please switch to M-Pesa Till or forward your SMS code on WhatsApp (+254 763 645 179).',
  };
}

/**
 * 3. M-PESA BUY GOODS TILL CODE SUBMISSION
 */
export async function submitMpesaTillCode({
  bookingRef,
  email,
  transactionCode,
  paymentPlan,
}) {
  const cleaned = String(transactionCode || '').trim().toUpperCase();
  if (!/^[A-Z0-9]{8,14}$/.test(cleaned)) {
    return {
      ok: false,
      error:
        'Please enter a valid M-Pesa confirmation code (8–14 alphanumeric characters, e.g. SLK84X92QP).',
    };
  }

  return apiRequest('/api/payments/mpesa-till', {
    method: 'POST',
    body: JSON.stringify({
      bookingRef,
      email,
      transactionCode: cleaned,
      paymentPlan,
    }),
  });
}

/**
 * 4. PAYPAL ORDERS V2 (SERVER CREATE + SERVER CAPTURE)
 */
export async function createPayPalOrder({ bookingRef, email, paymentPlan }) {
  return apiRequest('/api/payments/paypal-create', {
    method: 'POST',
    body: JSON.stringify({ bookingRef, email, paymentPlan }),
  });
}

export async function capturePayPalOrder({ bookingRef, orderId }) {
  return apiRequest('/api/payments/paypal-capture', {
    method: 'POST',
    body: JSON.stringify({ bookingRef, orderId }),
  });
}

/**
 * 5. BANK TRANSFER PROOF UPLOAD (VALIDATED <= 3 MB -> NEON POSTGRES PRIVATE STORAGE)
 */
const MAX_PROOF_BYTES = 3 * 1024 * 1024;
const ALLOWED_PROOF_TYPES = new Set([
  'application/pdf',
  'image/png',
  'image/jpeg',
  'image/webp',
]);

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error('Could not read the selected file.'));
    reader.readAsDataURL(file);
  });
}

export async function submitBankTransferProof({ bookingRef, email, file, referenceNote, paymentPlan }) {
  if (!file) {
    return {
      ok: false,
      error: 'Please attach a screenshot or PDF of your bank transfer receipt before submitting.',
    };
  }
  if (!ALLOWED_PROOF_TYPES.has(file.type)) {
    return {
      ok: false,
      error: 'Unsupported file format. Please upload a PDF, PNG, JPG, or WEBP file.',
    };
  }
  if (file.size > MAX_PROOF_BYTES) {
    return {
      ok: false,
      error: 'File is larger than 3 MB. Please attach a compressed screenshot or smaller PDF.',
    };
  }

  try {
    const fileBase64 = await fileToBase64(file);
    return apiRequest('/api/payments/bank-proof', {
      method: 'POST',
      body: JSON.stringify({
        bookingRef,
        email,
        paymentPlan,
        referenceNote,
        fileName: file.name,
        mimeType: file.type,
        fileBase64,
      }),
    });
  } catch (err) {
    return { ok: false, error: err.message || 'Unable to process proof file.' };
  }
}

/**
 * 6. CONTACT FORM SUBMISSION
 */
export async function submitContactInquiry(payload) {
  return apiRequest('/api/contact', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

/**
 * 7. ADMIN AUTH & OPERATIONS API
 */
export async function checkAdminSession() {
  return apiRequest('/api/admin/session', { method: 'GET' });
}

export async function adminLogin(email, password) {
  return apiRequest('/api/admin/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export async function adminLogout() {
  return apiRequest('/api/admin/logout', { method: 'POST' });
}

export async function fetchAdminBookings() {
  return apiRequest('/api/admin/bookings', { method: 'GET' });
}

export async function updateAdminBookingStatus(ref, action) {
  return apiRequest('/api/admin/bookings', {
    method: 'PATCH',
    body: JSON.stringify({ ref, action }),
  });
}

export async function fetchAdminInquiries() {
  return apiRequest('/api/admin/inquiries', { method: 'GET' });
}

export async function updateAdminInquiryStatus(ticketId, status) {
  return apiRequest('/api/admin/inquiries', {
    method: 'PATCH',
    body: JSON.stringify({ ticketId, status }),
  });
}

/**
 * 8. CONFIRMATION EMAIL & WHATSAPP TEMPLATE BUILDERS
 */
export function buildConfirmationTemplates(booking) {
  const serviceList = (booking.services || []).map((s) => s.name).join(', ');
  const balanceLine =
    booking.remainingBalance > 0
      ? `Remaining Balance: ${formatKES(booking.remainingBalance)} (Due by ${getBalanceDueDate(booking.eventDate)})`
      : `Remaining Balance: KES 0 (Settled in Full)`;

  const whatsappMessage = [
    `*DYNAMITE SIGNATURE CATERING & CULINARY EXPERIENCES*`,
    `Booking Confirmation — Ref: *${booking.ref}*`,
    `--------------------------------`,
    `Client: ${booking.clientName}`,
    `Service(s): ${serviceList}`,
    booking.eventOccasion ? `Occasion: ${booking.eventOccasion}` : '',
    `Event Date: ${booking.eventDate} at ${booking.eventTime}`,
    `Venue: ${booking.venue}`,
    `Guests: ${booking.guests}`,
    `Total Estimate: ${formatKES(booking.totalAmount)}`,
    `Amount Paid: ${formatKES(booking.amountPaid)} (${booking.paymentMethod})`,
    balanceLine,
    `Status: *${booking.status}*`,
    booking.transactionRef ? `Transaction Ref: ${booking.transactionRef}` : '',
    `--------------------------------`,
    `Eat Well. Live Well. — Chef Daniel Evans`,
  ]
    .filter(Boolean)
    .join('\n');

  const emailSubject = `Booking Confirmation [${booking.ref}] — Dynamite Signature Catering & Culinary Experiences`;

  const emailBody = [
    `Dear ${booking.clientName},`,
    ``,
    `Thank you for choosing ${SITE_CONFIG.brand.fullName}. We are honoured to curate your upcoming culinary experience.`,
    ``,
    `BOOKING SUMMARY`,
    `• Booking Reference: ${booking.ref}`,
    `• Status: ${booking.status}`,
    `• Selected Service(s): ${serviceList}`,
    booking.eventOccasion ? `• Event Occasion: ${booking.eventOccasion}` : null,
    `• Event Date & Time: ${booking.eventDate} at ${booking.eventTime}`,
    `• Venue / Location: ${booking.venue}`,
    `• Estimated Guests: ${booking.guests}`,
    booking.dietary?.length ? `• Dietary Notes: ${booking.dietary.join(', ')}` : null,
    booking.specialRequests ? `• Special Requests: ${booking.specialRequests}` : null,
    ``,
    `PAYMENT SUMMARY`,
    `• Total Amount: ${formatKES(booking.totalAmount)} (${formatUSDFromKES(booking.totalAmount)})`,
    `• Payment Plan: ${
      booking.paymentPlan === 'full'
        ? '100% Full Payment'
        : booking.paymentPlan === 'half'
          ? '50% Deposit (Balance due 3 days before event)'
          : 'Custom Proposal / Quote Requested'
    }`,
    `• Payment Method: ${booking.paymentMethod}`,
    `• Amount Recorded: ${formatKES(booking.amountPaid)}`,
    `• ${balanceLine}`,
    booking.transactionRef ? `• Transaction Reference: ${booking.transactionRef}` : null,
    ``,
    `Should you wish to refine your menu or schedule a tasting session, reach Chef Daniel Evans directly on ${SITE_CONFIG.brand.phoneDisplay} or reply to ${SITE_CONFIG.brand.email}.`,
    ``,
    `Warm culinary regards,`,
    `${SITE_CONFIG.brand.founderName}`,
    `${SITE_CONFIG.brand.founderTitle}`,
    `${SITE_CONFIG.brand.fullName}`,
    `"${SITE_CONFIG.brand.footerSignOff}"`,
  ]
    .filter((line) => line !== null)
    .join('\n');

  return { whatsappMessage, emailSubject, emailBody };
}

export function buildFoodOrderReceiptText(order) {
  if (!order) return '';
  const itemLines = (order.items || [])
    .map((item) => {
      const addons =
        item.addons && item.addons.length > 0
          ? ` (+ ${item.addons.map((a) => a.name).join(', ')})`
          : '';
      const spice = item.spiceLevel ? ` [${item.spiceLevel}]` : '';
      return `• ${item.quantity}x ${item.name}${addons}${spice} — ${formatKES(item.lineTotal)}`;
    })
    .join('\n');

  const fulfillment =
    order.fulfillmentType === 'pickup'
      ? 'Fulfillment: Self Pickup (Nairobi Kitchen)'
      : `Delivery: ${order.deliveryZone}\nAddress: ${order.deliveryAddress}`;

  return [
    `*DYNAMITE SIGNATURE OFFICIAL FOOD RECEIPT*`,
    `Order Ref: *${order.ref}*`,
    `Customer: ${order.customerName} (${order.phone})`,
    fulfillment,
    order.deliveryNotes ? `Notes: ${order.deliveryNotes}` : '',
    `--------------------------------`,
    itemLines,
    `--------------------------------`,
    `Subtotal: ${formatKES(order.subtotal)}`,
    `Delivery: ${order.deliveryFee > 0 ? formatKES(order.deliveryFee) : 'FREE'}`,
    `*Total: ${formatKES(order.totalAmount)}*`,
    `Method: ${order.paymentMethod}`,
    `Status: *${order.paymentStatus}*`,
    order.transactionRef ? `Transaction Ref: *${order.transactionRef}*` : '',
    `--------------------------------`,
    `Dynamite Signature Catering & Culinary Experiences`,
  ]
    .filter(Boolean)
    .join('\n');
}

/**
 * 10. RESTAURANT FOOD ORDERING API (PUBLIC + LIVE TRACKER + ADMIN KITCHEN)
 */
export async function createFoodOrder(payload) {
  return apiRequest('/api/orders', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function lookupPublicFoodOrder(ref, phone) {
  const cleanRef = String(ref || '').trim().toUpperCase();
  const cleanPhone = String(phone || '').trim();
  if (!cleanRef || !cleanPhone) {
    return {
      ok: false,
      error: 'Please enter both your Food Order Reference (DSO-...) and Phone number.',
    };
  }
  return apiRequest(
    `/api/orders?ref=${encodeURIComponent(cleanRef)}&phone=${encodeURIComponent(cleanPhone)}`,
    { method: 'GET' }
  );
}

export async function fetchAdminFoodOrders() {
  return apiRequest('/api/orders?scope=admin', { method: 'GET' });
}

export async function updateAdminFoodOrder(ref, patch) {
  return apiRequest('/api/orders', {
    method: 'PATCH',
    body: JSON.stringify({ ref, ...patch }),
  });
}

/**
 * 11. LIVE CMS CATALOG & IMAGE UPLOAD API (SERVICES + RESTAURANT MENU)
 */
export async function fetchLiveCatalog() {
  return apiRequest(`/api/catalog?_=${Date.now()}`, {
    method: 'GET',
    cache: 'no-store',
  });
}

export async function saveAdminCatalog(target, items) {
  return apiRequest('/api/catalog', {
    method: 'PUT',
    body: JSON.stringify({ target, items }),
  });
}

export async function resetAdminCatalog(target) {
  return apiRequest('/api/catalog', {
    method: 'PUT',
    body: JSON.stringify({ target, action: 'reset' }),
  });
}

export async function uploadAdminImage({ fileName, mimeType, base64 }) {
  return apiRequest('/api/catalog', {
    method: 'POST',
    body: JSON.stringify({ fileName, mimeType, base64 }),
  });
}
