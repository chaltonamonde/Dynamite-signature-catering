import { formatKESServer } from './http.js';

const DEFAULT_NOTIFY_EMAIL = 'chef-danielevans@hotmail.com';

async function sendResendEmail({ to, subject, text, replyTo }) {
  const apiKey = (process.env.RESEND_API_KEY || '').trim();
  const from =
    (process.env.EMAIL_FROM || '').trim() ||
    'Dynamite Signature Catering <onboarding@resend.dev>';

  if (!apiKey) {
    return { sent: false, reason: 'RESEND_API_KEY not configured' };
  }

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: Array.isArray(to) ? to : [to],
        subject,
        text,
        reply_to: replyTo || undefined,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      return { sent: false, reason: `Resend HTTP ${res.status}: ${errText.slice(0, 140)}` };
    }
    const data = await res.json();
    return { sent: true, id: data.id };
  } catch (err) {
    return { sent: false, reason: err.message };
  }
}

export async function sendBookingNotifications(booking, headline = 'Booking Update') {
  const businessEmail = (process.env.BUSINESS_NOTIFY_EMAIL || DEFAULT_NOTIFY_EMAIL).trim();
  const serviceList = (booking.services || []).map((s) => s.name).join(', ');

  const summaryLines = [
    `DYNAMITE SIGNATURE CATERING & CULINARY EXPERIENCES`,
    `${headline} — Ref: ${booking.ref}`,
    `================================================`,
    `Status: ${booking.status}`,
    `Client: ${booking.clientName}`,
    `Phone: ${booking.phone}`,
    `Email: ${booking.email}`,
    `Services: ${serviceList}`,
    booking.eventOccasion ? `Occasion: ${booking.eventOccasion}` : null,
    `Event Date & Time: ${booking.eventDate} at ${booking.eventTime}`,
    `Venue: ${booking.venue}`,
    `Guests: ${booking.guests}`,
    booking.dietary?.length ? `Dietary: ${booking.dietary.join(', ')}` : null,
    booking.specialRequests ? `Special Requests: ${booking.specialRequests}` : null,
    ``,
    `FINANCIAL SUMMARY`,
    `Estimated Total: ${formatKESServer(booking.totalAmount)}`,
    `Payment Plan: ${booking.paymentPlan}`,
    `Payment Method: ${booking.paymentMethod}`,
    `Amount Recorded: ${formatKESServer(booking.amountPaid)}`,
    `Remaining Balance: ${formatKESServer(booking.remainingBalance)}`,
    booking.transactionRef ? `Transaction Ref: ${booking.transactionRef}` : null,
    booking.proofFileName ? `Uploaded Proof: ${booking.proofFileName}` : null,
    `================================================`,
    `Eat Well. Live Well. — Chef Daniel Evans (+254 763 645 179)`,
  ]
    .filter((line) => line !== null)
    .join('\n');

  const results = await Promise.all([
    sendResendEmail({
      to: businessEmail,
      replyTo: booking.email,
      subject: `[${booking.ref}] ${headline} — ${booking.clientName} (${formatKESServer(booking.totalAmount)})`,
      text: summaryLines,
    }),
    booking.email
      ? sendResendEmail({
          to: booking.email,
          replyTo: businessEmail,
          subject: `Booking Confirmation [${booking.ref}] — Dynamite Signature Catering`,
          text: `Dear ${booking.clientName},\n\nThank you for choosing Dynamite Signature Catering & Culinary Experiences.\n\n${summaryLines}`,
        })
      : Promise.resolve({ sent: false, reason: 'No client email' }),
  ]);

  return { business: results[0], client: results[1] };
}

export async function sendContactNotifications(inquiry) {
  const businessEmail = (process.env.BUSINESS_NOTIFY_EMAIL || DEFAULT_NOTIFY_EMAIL).trim();
  const body = [
    `NEW WEBSITE INQUIRY — Ticket ${inquiry.ticket_id}`,
    `================================================`,
    `Name: ${inquiry.name}`,
    `Phone: ${inquiry.phone}`,
    `Email: ${inquiry.email}`,
    `Subject: ${inquiry.topic}`,
    ``,
    `Message:`,
    inquiry.message,
  ].join('\n');

  const [business, client] = await Promise.all([
    sendResendEmail({
      to: businessEmail,
      replyTo: inquiry.email,
      subject: `[${inquiry.ticket_id}] ${inquiry.topic} — ${inquiry.name}`,
      text: body,
    }),
    sendResendEmail({
      to: inquiry.email,
      replyTo: businessEmail,
      subject: `We Received Your Inquiry [${inquiry.ticket_id}] — Dynamite Signature Catering`,
      text: `Dear ${inquiry.name},\n\nThank you for reaching out to Dynamite Signature Catering & Culinary Experiences. Chef Daniel Evans' hospitality desk has received your inquiry (${inquiry.ticket_id}) and will reply shortly.\n\nFor urgent inquiries, call or WhatsApp +254 763 645 179.\n\nWarm regards,\nChef Daniel Evans\n"Eat Well. Live Well."`,
    }),
  ]);

  return { business, client };
}

export async function sendFoodOrderNotifications(order, headline = 'New Food Order') {
  const businessEmail = (process.env.BUSINESS_NOTIFY_EMAIL || DEFAULT_NOTIFY_EMAIL).trim();
  const itemLines = (order.items || [])
    .map((item) => {
      const addons =
        item.addons && item.addons.length > 0
          ? ` (+ ${item.addons.map((a) => a.name).join(', ')})`
          : '';
      return `• ${item.quantity}x ${item.name}${addons} — ${formatKESServer(item.lineTotal)}`;
    })
    .join('\n');

  const summary = [
    `DYNAMITE SIGNATURE KITCHEN — ${headline}`,
    `Order Ref: ${order.ref}`,
    `================================================`,
    `Customer: ${order.customerName}`,
    `Phone: ${order.phone}`,
    order.email ? `Email: ${order.email}` : null,
    `Fulfillment: ${order.fulfillmentType === 'pickup' ? 'Self Pickup' : `Delivery (${order.deliveryZone}) — ${order.deliveryAddress}`}`,
    order.deliveryNotes ? `Notes: ${order.deliveryNotes}` : null,
    ``,
    `ITEMS`,
    itemLines,
    ``,
    `Subtotal: ${formatKESServer(order.subtotal)}`,
    `Delivery: ${order.deliveryFee > 0 ? formatKESServer(order.deliveryFee) : 'FREE'}`,
    `Total: ${formatKESServer(order.totalAmount)}`,
    `Payment: ${order.paymentMethod} (${order.paymentStatus})`,
    order.transactionRef ? `Transaction Ref: ${order.transactionRef}` : null,
    `================================================`,
  ]
    .filter((line) => line !== null)
    .join('\n');

  const [business, client] = await Promise.all([
    sendResendEmail({
      to: businessEmail,
      replyTo: order.email || undefined,
      subject: `[${order.ref}] ${headline} — ${order.customerName} (${formatKESServer(order.totalAmount)})`,
      text: summary,
    }),
    order.email
      ? sendResendEmail({
          to: order.email,
          replyTo: businessEmail,
          subject: `Food Order Confirmation [${order.ref}] — Dynamite Signature Kitchen`,
          text: `Dear ${order.customerName},\n\nThank you for ordering from Dynamite Signature Kitchen.\n\n${summary}`,
        })
      : Promise.resolve({ sent: false, reason: 'No client email' }),
  ]);

  return { business, client };
}

