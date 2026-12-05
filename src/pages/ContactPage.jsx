import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  Clock,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react';
import { SITE_CONFIG, getWhatsAppUrl } from '../config/config';
import { submitContactInquiry } from '../services/paymentHandlers';
import PageHeroBanner from '../components/PageHeroBanner';
import Reveal from '../components/Reveal';
import FaqAccordion from '../components/FaqAccordion';

const INQUIRY_TYPES = [
  'Custom Event Hosting (Birthdays, Graduations, Ruracio, Parties, etc.)',
  'Wedding & Event Catering',
  'Corporate & Institutional Catering',
  'Outdoor Catering & Live BBQ',
  'Private Chef & Personal Dining',
  'Hospitality Consultancy / Menu Costing / Training',
  'General Inquiry',
];

export default function ContactPage() {
  const { brand, deliveryAreas } = SITE_CONFIG;

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    topic: INQUIRY_TYPES[0],
    message: '',
    website: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submittedTicket, setSubmittedTicket] = useState(null);
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [showCoverageMobile, setShowCoverageMobile] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');

    const phoneDigits = String(form.phone || '').replace(/\D/g, '');
    if (phoneDigits.length < 9 || phoneDigits.length > 15) {
      setSubmitError('Please enter a valid phone / WhatsApp number (9–15 digits).');
      return;
    }
    if (form.message.trim().length < 10) {
      setSubmitError('Please share at least 10 characters about your event or inquiry.');
      return;
    }
    if (!privacyAccepted) {
      setSubmitError('Please confirm that you agree to our Privacy Policy before submitting.');
      return;
    }

    setSubmitting(true);
    const result = await submitContactInquiry(form);
    setSubmitting(false);
    if (result.ok) {
      setSubmittedTicket(result.ticketId);
      setPrivacyAccepted(false);
      setForm({
        name: '',
        email: '',
        phone: '',
        topic: INQUIRY_TYPES[0],
        message: '',
        website: '',
      });
    } else {
      setSubmitError(
        result.error ||
          'We could not send your inquiry right now. Please reach us directly on WhatsApp.'
      );
    }
  };

  return (
    <div className="bg-bg text-ink">
      {/* Option-A Architectural Page Hero */}
      <PageHeroBanner
        breadcrumbLabel="Contact Concierge"
        eyebrow="Get In Touch"
        title="Speak With"
        highlight="Chef Daniel’s Concierge"
        subtitle="Planning a wedding, corporate gala, private dinner, or consultancy project in Nairobi or East Africa? Reach us directly."
        badges={['Mon–Sun Desk', 'Same-Day Proposals', brand.regionServed]}
        aside={
          <div className="rounded-2xl border border-gold/35 bg-card p-5 space-y-3.5 shadow-[0_16px_38px_-18px_rgba(42,33,24,0.16)]">
            <div className="flex items-center justify-between border-b border-line pb-2.5">
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-goldtext">
                Direct Booking &amp; RFP Desk
              </span>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-ink">
                <span className="h-2 w-2 rounded-full bg-emerald-600" aria-hidden="true" />
                Active
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-xl border border-line bg-bg p-3">
                <p className="text-[10px] uppercase tracking-wider text-muted">Direct Line</p>
                <a
                  href={`tel:${brand.phoneDisplay.replace(/\s+/g, '')}`}
                  className="mt-1 block font-semibold text-ink hover:text-goldtext truncate"
                >
                  {brand.phoneDisplay}
                </a>
              </div>
              <div className="rounded-xl border border-line bg-bg p-3">
                <p className="text-[10px] uppercase tracking-wider text-muted">Consultations</p>
                <p className="mt-1 font-semibold text-ink">Nairobi &amp; EA</p>
              </div>
            </div>
            <a
              href="#contact-message-form"
              className="btn-outline-gold flex min-h-[42px] w-full items-center justify-center rounded-full px-4 py-2 text-xs font-semibold"
            >
              Write Inquiry Below &darr;
            </a>
          </div>
        }
      />

      <section className="py-6 sm:py-10 lg:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

          {/* Mobile Quick Concierge Bar */}
          <div className="lg:hidden mt-6 mb-5 space-y-2.5">
            <div className="grid grid-cols-3 gap-2.5">
              <a
                href={getWhatsAppUrl()}
                target="_blank"
                rel="noreferrer"
                className="flex min-h-[84px] flex-col items-center justify-center gap-1.5 rounded-2xl border border-gold bg-card px-2 py-3 text-center transition active:scale-95"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gold text-ink">
                  <MessageCircle className="h-4 w-4" />
                </span>
                <span className="text-xs font-semibold text-ink">WhatsApp</span>
                <span className="text-[10px] font-medium text-goldtext">Fastest</span>
              </a>

              <a
                href={`tel:${brand.phoneDisplay.replace(/\s+/g, '')}`}
                className="flex min-h-[84px] flex-col items-center justify-center gap-1.5 rounded-2xl border border-line bg-card px-2 py-3 text-center transition hover:border-gold active:scale-95"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-bg text-goldtext">
                  <Phone className="h-4 w-4" />
                </span>
                <span className="text-xs font-semibold text-ink">Call Desk</span>
                <span className="text-[10px] text-muted">
                  {brand.phoneDisplay.replace(/^\+254\s?/, '0')}
                </span>
              </a>

              <a
                href={`mailto:${brand.email}`}
                className="flex min-h-[84px] flex-col items-center justify-center gap-1.5 rounded-2xl border border-line bg-card px-2 py-3 text-center transition hover:border-gold active:scale-95"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-bg text-goldtext">
                  <Mail className="h-4 w-4" />
                </span>
                <span className="text-xs font-semibold text-ink">Email</span>
                <span className="text-[10px] text-muted">RFPs &amp; Info</span>
              </a>
            </div>

            <div className="flex items-center justify-between gap-2 rounded-xl border border-line bg-card px-3.5 py-2.5 text-[11px] text-muted">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-goldtext shrink-0" />
                <span>{brand.regionServed}</span>
              </span>
              <span className="inline-flex items-center gap-1 text-goldtext font-medium shrink-0">
                <Clock className="h-3 w-3" />
                <span>Mon–Sun</span>
              </span>
            </div>
          </div>

          <div id="contact-message-form" className="mt-2 lg:mt-4 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Desktop Left Contact Info Column */}
            <Reveal className="hidden lg:block lg:col-span-5">
              <div className="flex h-full flex-col gap-4">
                <div className="rounded-2xl border border-line bg-card p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-gold bg-bg px-2.5 py-0.5 text-[11px] font-semibold text-goldtext">
                      Fastest Response
                    </span>
                    <span className="text-[11px] text-muted">Direct Events Desk</span>
                  </div>
                  <h2 className="mt-2.5 text-lg font-semibold text-ink">
                    Instant WhatsApp Concierge
                  </h2>
                  <p className="mt-1.5 text-xs text-muted leading-relaxed">
                    Message our events desk directly to check date availability, request sample
                    menus, or schedule a private tasting.
                  </p>
                  <a
                    href={getWhatsAppUrl()}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-gold mt-4 min-h-[44px] inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>Chat on WhatsApp &bull; {brand.phoneDisplay}</span>
                  </a>
                </div>

                <div className="flex-1 flex flex-col justify-between rounded-2xl border border-line bg-card p-5 space-y-4">
                  <div className="flex items-start gap-3.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line bg-bg text-goldtext">
                      <Phone className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-widest text-muted">
                        Call Directly
                      </p>
                      <a
                        href={`tel:${brand.phoneDisplay.replace(/\s+/g, '')}`}
                        className="text-sm font-semibold text-ink hover:text-goldtext"
                      >
                        {brand.phoneDisplay}
                      </a>
                      <p className="text-[11px] text-muted">
                        {brand.founderName}, {brand.founderTitle}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line bg-bg text-goldtext">
                      <Mail className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-widest text-muted">
                        Email Desk
                      </p>
                      <a
                        href={`mailto:${brand.email}`}
                        className="text-sm font-semibold text-ink break-all hover:text-goldtext"
                      >
                        {brand.email}
                      </a>
                      <p className="text-[11px] text-muted">
                        Proposals, RFPs &amp; corporate LPOs
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line bg-bg text-goldtext">
                      <MapPin className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-widest text-muted">
                        Location
                      </p>
                      <p className="text-sm font-semibold text-ink">{brand.regionServed}</p>
                      <p className="text-[11px] text-muted">
                        On-site catering &amp; central kitchen delivery
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line bg-bg text-goldtext">
                      <Clock className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-widest text-muted">Hours</p>
                      <p className="text-xs text-ink leading-snug">{brand.hours}</p>
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>

            {/* Right Contact Form */}
            <Reveal delay={80} className="lg:col-span-7">
              <div className="flex h-full flex-col rounded-2xl border border-line bg-card p-4 sm:p-7 shadow-[0_14px_34px_-18px_rgba(42,33,24,0.14)]">
                <div>
                  <h2 className="text-xl sm:text-2xl font-semibold text-ink">Send Us a Message</h2>
                  <p className="mt-1 text-xs sm:text-sm text-muted">
                    Tell us about your event vision, guest count, or hospitality consultancy goals.
                  </p>
                </div>

                {submittedTicket ? (
                  <div className="mt-6 rounded-2xl border border-gold bg-bg p-6 text-center space-y-3">
                    <CheckCircle2 className="mx-auto h-10 w-10 sm:h-12 sm:w-12 text-goldtext" />
                    <h3 className="text-lg sm:text-xl font-semibold text-ink">
                      Inquiry Received!
                    </h3>
                    <p className="text-xs sm:text-sm text-muted">
                      Reference{' '}
                      <strong className="font-mono text-goldtext">{submittedTicket}</strong>. Chef
                      Daniel&rsquo;s hospitality desk will respond shortly.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSubmittedTicket(null)}
                      className="btn-outline-gold mt-2 min-h-[44px] rounded-full px-5 py-2 text-xs font-semibold"
                    >
                      Send Another Inquiry
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                    {submitError && (
                      <div
                        role="alert"
                        className="flex items-start gap-2.5 rounded-xl border border-ink bg-bg p-3.5 text-xs text-ink"
                      >
                        <AlertCircle className="h-4 w-4 shrink-0 text-goldtext mt-0.5" />
                        <span>{submitError}</span>
                      </div>
                    )}
                    <input
                      type="text"
                      name="website"
                      tabIndex={-1}
                      autoComplete="off"
                      aria-hidden="true"
                      value={form.website}
                      onChange={(e) => setForm({ ...form, website: e.target.value })}
                      className="hidden"
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label
                          htmlFor="contact-name"
                          className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-goldtext"
                        >
                          Full Name *
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          required
                          placeholder="Your Name"
                          value={form.name}
                          onChange={(e) => setForm({ ...form, name: e.target.value })}
                          className="min-h-[46px] w-full rounded-xl border border-line bg-bg px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/60 focus:border-gold focus:outline-none"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="contact-phone"
                          className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-goldtext"
                        >
                          Phone / WhatsApp *
                        </label>
                        <input
                          id="contact-phone"
                          type="tel"
                          required
                          placeholder="+254 7XX XXX XXX"
                          value={form.phone}
                          onChange={(e) => setForm({ ...form, phone: e.target.value })}
                          className="min-h-[46px] w-full rounded-xl border border-line bg-bg px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/60 focus:border-gold focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label
                          htmlFor="contact-email"
                          className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-goldtext"
                        >
                          Email Address *
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          required
                          placeholder="you@example.com"
                          value={form.email}
                          onChange={(e) => setForm({ ...form, email: e.target.value })}
                          className="min-h-[46px] w-full rounded-xl border border-line bg-bg px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/60 focus:border-gold focus:outline-none"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="contact-topic"
                          className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-goldtext"
                        >
                          Inquiry Subject
                        </label>
                        <select
                          id="contact-topic"
                          value={form.topic}
                          onChange={(e) => setForm({ ...form, topic: e.target.value })}
                          className="min-h-[46px] w-full rounded-xl border border-line bg-bg px-3.5 py-2.5 text-sm text-ink focus:border-gold focus:outline-none"
                        >
                          {INQUIRY_TYPES.map((t) => (
                            <option key={t} value={t} className="bg-card">
                              {t}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="contact-message"
                        className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-goldtext"
                      >
                        Message *
                      </label>
                      <textarea
                        id="contact-message"
                        rows={4}
                        required
                        placeholder="Share your anticipated event date, guest count, venue, or consultancy needs..."
                        value={form.message}
                        onChange={(e) => setForm({ ...form, message: e.target.value })}
                        className="w-full lg:h-24 rounded-xl border border-line bg-bg px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/60 focus:border-gold focus:outline-none"
                      />
                    </div>

                    <label
                      htmlFor="contact-privacy-checkbox"
                      className="flex items-start gap-2.5 text-[11px] sm:text-xs text-muted cursor-pointer"
                    >
                      <input
                        id="contact-privacy-checkbox"
                        type="checkbox"
                        checked={privacyAccepted}
                        onChange={(e) => setPrivacyAccepted(e.target.checked)}
                        className="mt-0.5 h-4 w-4 rounded accent-gold"
                      />
                      <span>
                        I consent to {brand.shortName} using my details to respond to this inquiry
                        in accordance with the{' '}
                        <Link to="/privacy" className="text-goldtext underline hover:text-ink">
                          Privacy Policy
                        </Link>
                        .
                      </span>
                    </label>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="btn-gold w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full py-3.5 text-sm disabled:opacity-60"
                    >
                      {submitting ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Send className="h-4 w-4" />
                      )}
                      <span>{submitting ? 'Sending Inquiry...' : 'Send Message'}</span>
                    </button>
                  </form>
                )}
              </div>
            </Reveal>
          </div>

          {/* Mobile Coverage & Map Expander */}
          <div className="sm:hidden mt-4">
            <button
              type="button"
              onClick={() => setShowCoverageMobile((v) => !v)}
              aria-expanded={showCoverageMobile}
              className="btn-outline-gold w-full min-h-[44px] inline-flex items-center justify-between rounded-xl px-4 py-2.5 text-xs font-semibold"
            >
              <span className="inline-flex items-center gap-2">
                <MapPin className="h-4 w-4 text-goldtext" />
                <span>{showCoverageMobile ? 'Hide Service Zones & Map' : 'View Service Zones & Map'}</span>
              </span>
              <ChevronDown
                className={`h-4 w-4 transition-transform ${showCoverageMobile ? 'rotate-180' : ''}`}
              />
            </button>
          </div>

          {/* Mobile Service Zones Strip */}
          <div
            className={`lg:hidden mt-3 sm:mt-6 rounded-2xl border border-line bg-card p-3.5 sm:p-4 ${
              showCoverageMobile ? 'block' : 'hidden sm:block'
            }`}
          >
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-goldtext">
              Nairobi &amp; East Africa Service Zones
            </p>
            <div className="mt-2.5 flex overflow-x-auto no-scrollbar gap-2 pb-0.5">
              {deliveryAreas.map((area) => (
                <span
                  key={area}
                  className="shrink-0 rounded-full border border-line bg-bg px-3 py-1.5 text-[11px] text-ink"
                >
                  {area}
                </span>
              ))}
            </div>
          </div>

          {/* Map & Regional Coverage */}
          <Reveal delay={100} className={showCoverageMobile ? 'block' : 'hidden sm:block'}>
            <div className="mt-3 sm:mt-6 lg:mt-7 grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-stretch">
              <div className="lg:col-span-7 flex flex-col overflow-hidden rounded-2xl border border-line bg-card">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 border-b border-line px-4 py-3 sm:px-5 sm:py-3.5">
                  <div>
                    <h3 className="text-base font-semibold text-ink">
                      Operating Across Nairobi &amp; East Africa
                    </h3>
                    <p className="text-[11px] sm:text-xs text-muted">
                      Central Catering Operations &bull; Nairobi, Kenya
                    </p>
                  </div>
                  <span className="text-[11px] sm:text-xs text-goldtext font-medium">
                    On-site Events &amp; Regional Consultancy
                  </span>
                </div>
                <iframe
                  title="Dynamite Signature Catering — Nairobi, Kenya Map"
                  src={brand.googleMapsEmbedUrl}
                  className="h-[140px] sm:h-56 lg:h-[300px] w-full flex-1"
                  style={{ border: 0 }}
                  allowFullScreen=""
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>

              <div className="hidden lg:flex lg:col-span-5 flex-col justify-between rounded-2xl border border-line bg-card p-5">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-goldtext">
                    Nairobi &amp; Regional Service Zones
                  </p>
                  <p className="mt-1.5 text-xs text-muted leading-relaxed">
                    Full-service mobile kitchen setups, plated gala service, and central kitchen
                    deliveries across greater Nairobi and major regional destinations.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {deliveryAreas.map((area) => (
                      <span
                        key={area}
                        className="rounded-full border border-line bg-bg px-3 py-1 text-xs text-ink"
                      >
                        {area}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="mt-4 border-t border-line pt-3 flex items-center justify-between text-[11px] text-muted">
                  <span>Destination Weddings &amp; Retreats</span>
                  <span className="text-goldtext font-semibold">Kenya &amp; East Africa</span>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <FaqAccordion compact />
    </div>
  );
}
