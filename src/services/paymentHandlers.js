/**
 * ============================================================================
 * PAYMENT & INTEGRATION HANDLERS (MOCK FRONTEND IMPLEMENTATION)
 * ============================================================================
 * Every backend and payment gateway touchpoint is isolated in this file and
 * clearly marked with a TODO comment so you can plug in your production APIs
 * without touching the React UI components.
 */

import { SITE_CONFIG, formatKES, formatUSDFromKES, getBalanceDueDate } from '../config/config';

/**
 * Normalize Kenyan phone numbers to 2547XXXXXXXX / 2541XXXXXXXX format for Daraja API
 */
export function normalizeKenyanPhone(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (digits.startsWith('254') && digits.length === 12) return digits;
  if ((digits.startsWith('07') || digits.startsWith('01')) && digits.length === 10) {
    return `254${digits.slice(1)}`;
  }
  if ((digits.startsWith('7') || digits.startsWith('1')) && digits.length === 9) {
    return `254${digits}`;
  }
  return null;
}

/**
 * 1. M-PESA DARAJA STK PUSH (LIPA NA M-PESA ONLINE)
 * ----------------------------------------------------------------------------
 * TODO: Connect Safaricom Daraja API via your secure backend endpoint:
 *   POST /api/payments/mpesa/stk-push
 *   Body: { phone: '2547XXXXXXXX', amount: number, accountReference: bookingRef, description: string }
 *   Backend handles:
 *     1) OAuth token fetch from https://sandbox.safaricom.co.ke/oauth/v1/generate (or live)
 *     2) Password = Base64(BusinessShortCode + Passkey + Timestamp)
 *     3) POST to /mpesa/stkpush/v1/processrequest
 *     4) Receive async callback at SITE_CONFIG.payments.mpesaStk.callbackUrl
 *     5) Poll GET /api/payments/mpesa/status/:checkoutRequestId until ResultCode === 0
 */
export async function initiateMpesaStkPush({
  phone,
  amountKES,
  bookingRef,
  simulateFailure = false,
}) {
  const normalizedPhone = normalizeKenyanPhone(phone);
  if (!normalizedPhone) {
    return {
      ok: false,
      error: 'Please enter a valid Kenyan M-Pesa number (e.g., 0712 345 678 or 254712345678).',
    };
  }

  // Simulated network round-trip for STK prompt push + handset PIN confirmation
  await new Promise((resolve) => setTimeout(resolve, 2400));

  if (simulateFailure) {
    return {
      ok: false,
      error:
        'STK Push declined or timed out (DS Timeout / Cancelled by user). Please ensure your phone is unlocked and try again, or use M-Pesa Till Number.',
    };
  }

  const randomCode = `SL${Math.random().toString(36).substring(2, 10).toUpperCase()}`;
  return {
    ok: true,
    transactionRef: randomCode,
    checkoutRequestId: `ws_CO_${Date.now()}`,
    phone: normalizedPhone,
    amountKES,
    bookingRef,
    statusAfterPayment: 'confirmed', // Maps to 'Paid' (100%) or 'Deposit Paid' (50%)
    message: `M-Pesa payment of ${formatKES(amountKES)} confirmed via STK Push (${randomCode}).`,
  };
}

/**
 * 2. M-PESA BUY GOODS TILL NUMBER VERIFICATION
 * ----------------------------------------------------------------------------
 * TODO: Connect backend endpoint POST /api/payments/mpesa/till-confirm
 *   Optionally cross-check against Daraja C2B Confirmation Webhook logs or flag
 *   for finance team verification in the Admin Dashboard.
 */
export async function submitMpesaTillCode({ transactionCode, amountKES, bookingRef }) {
  const cleaned = String(transactionCode || '').trim().toUpperCase();
  if (!/^[A-Z0-9]{8,14}$/.test(cleaned)) {
    return {
      ok: false,
      error: 'Please enter a valid M-Pesa confirmation code (8–14 alphanumeric characters, e.g. SLK84X92QP).',
    };
  }

  await new Promise((resolve) => setTimeout(resolve, 1100));

  return {
    ok: true,
    transactionRef: cleaned,
    amountKES,
    bookingRef,
    statusAfterPayment: 'pending_verification',
    message: `M-Pesa Till code ${cleaned} logged for verification against Till ${SITE_CONFIG.payments.mpesaTill.tillNumber}.`,
  };
}

/**
 * 3. PAYPAL CHECKOUT (SANDBOX PLACEHOLDER)
 * ----------------------------------------------------------------------------
 * TODO: Integrate live @paypal/react-paypal-js SDK using SITE_CONFIG.payments.paypal.clientId
 *   and create/capture orders on your backend:
 *   POST /api/payments/paypal/create-order
 *   POST /api/payments/paypal/capture-order
 */
export async function processPayPalSandboxCheckout({ amountKES, bookingRef, payerEmail }) {
  await new Promise((resolve) => setTimeout(resolve, 1800));

  const usdAmount = (Number(amountKES) / SITE_CONFIG.payments.kesToUsdRate).toFixed(2);
  const orderId = `PP-SBX-${Math.floor(100000 + Math.random() * 900000)}`;

  return {
    ok: true,
    transactionRef: orderId,
    amountKES,
    amountUSD: usdAmount,
    payerEmail: payerEmail || 'sandbox-buyer@paypal.example',
    bookingRef,
    statusAfterPayment: 'confirmed',
    message: `PayPal sandbox payment of $${usdAmount} USD (${formatKES(amountKES)}) approved.`,
  };
}

/**
 * 4. BANK TRANSFER PROOF OF PAYMENT UPLOAD
 * ----------------------------------------------------------------------------
 * TODO: Upload proof file to AWS S3 / Cloudflare R2 / Google Cloud Storage via
 *   signed URL and notify finance via POST /api/payments/bank-transfer/proof
 */
export async function submitBankTransferProof({ fileName, referenceNote, amountKES, bookingRef }) {
  if (!fileName) {
    return {
      ok: false,
      error: 'Please attach a screenshot or PDF of your bank transfer receipt before submitting.',
    };
  }

  await new Promise((resolve) => setTimeout(resolve, 1200));

  const txRef = referenceNote?.trim() || `BANK-${Date.now().toString().slice(-6)}`;
  return {
    ok: true,
    transactionRef: txRef,
    proofFileName: fileName,
    amountKES,
    bookingRef,
    statusAfterPayment: 'pending_verification',
    message: `Bank transfer proof (${fileName}) uploaded and queued for verification.`,
  };
}

/**
 * 5. CONTACT FORM SUBMISSION HANDLER
 * ----------------------------------------------------------------------------
 * TODO: Connect to your backend mail API (Resend, SendGrid, Postmark, or Formspree)
 *   to deliver leads directly to chef-danielevans@hotmail.com
 */
export async function submitContactInquiry(payload) {
  await new Promise((resolve) => setTimeout(resolve, 1000));
  return {
    ok: true,
    ticketId: `INQ-${Date.now().toString().slice(-5)}`,
    receivedAt: new Date().toISOString(),
    payload,
  };
}

/**
 * 6. CONFIRMATION EMAIL & WHATSAPP TEMPLATE BUILDERS
 * ----------------------------------------------------------------------------
 * TODO: Trigger automated transactional email & WhatsApp Cloud API notification
 *   from the backend immediately upon booking/payment confirmation.
 */
export function buildConfirmationTemplates(booking) {
  const serviceList = booking.services.map((s) => s.name).join(', ');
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

