import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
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
import SectionHeading from '../components/SectionHeading';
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
    <div className="bg-[#0A0A0A] pt-20 sm:pt-24 text-white">
      <section className="py-8 sm:py-10 lg:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <SectionHeading
              as="h1"
              eyebrow="Get In Touch"
              title="Speak With"
              highlight="Chef Daniel’s Concierge"
              subtitle="Planning a wedding, corporate gala, private dinner, or consultancy project in Nairobi or East Africa? Reach us directly."
            />
          </Reveal>

          {/* MOBILE 3-ACTION QUICK CONCIERGE BAR (Replaces 3 stacked cards before the form) */}
          <div className="lg:hidden mt-6 mb-5 space-y-2.5">
            <div className="grid grid-cols-3 gap-2.5">
              <a
                href={getWhatsAppUrl()}
                target="_blank"
                rel="noreferrer"
                className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-[#25D366]/45 bg-[#0F1E15] px-2 py-3.5 text-center transition active:scale-95"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#25D366] text-[#0A0A0A]">
                  <MessageCircle className="h-4 w-4 fill-current" />
                </span>
                <span className="text-xs font-semibold text-white">WhatsApp</span>
                <span className="text-[10px] text-[#25D366]">Fastest</span>
              </a>

              <a
                href={`tel:${brand.phoneDisplay.replace(/\s+/g, '')}`}
                className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-[#D4AF37]/35 bg-[#141210] px-2 py-3.5 text-center transition active:scale-95"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#D4AF37]/40 bg-[#0A0A0A] text-[#D4AF37]">
                  <Phone className="h-4 w-4" />
                </span>
                <span className="text-xs font-semibold text-white">Call Desk</span>
                <span className="text-[10px] text-white/60">
                  {brand.phoneDisplay.replace(/^\+254\s?/, '0')}
                </span>
              </a>

              <a
                href={`mailto:${brand.email}`}
                className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-[#D4AF37]/35 bg-[#141210] px-2 py-3.5 text-center transition active:scale-95"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#D4AF37]/40 bg-[#0A0A0A] text-[#D4AF37]">
                  <Mail className="h-4 w-4" />
                </span>
                <span className="text-xs font-semibold text-white">Email</span>
                <span className="text-[10px] text-white/55">RFPs &amp; Info</span>
              </a>
            </div>

            <div className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#141210] px-3.5 py-2.5 text-[11px] text-white/70">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-[#C8102E] shrink-0" />
                <span>{brand.regionServed}</span>
              </span>
              <span className="inline-flex items-center gap-1 text-[#F3DA82] shrink-0">
                <Clock className="h-3 w-3" />
                <span>Mon–Sun</span>
              </span>
            </div>
          </div>

          <div className="mt-4 lg:mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Desktop Left Contact Info & WhatsApp Column (Hidden on mobile where Quick Bar sits above) */}
            <Reveal className="hidden lg:block lg:col-span-5">
              <div className="flex h-full flex-col gap-4">
                {/* Direct WhatsApp Card */}
                <div className="rounded-2xl border border-[#25D366]/35 bg-gradient-to-br from-[#0F1E15] to-[#12100E] p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#25D366]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#25D366]">
                      Fastest Response
                    </span>
                    <span className="text-[11px] text-white/45">Direct Events Desk</span>
                  </div>
                  <h2 className="mt-2.5 text-lg font-semibold text-white">
                    Instant WhatsApp Concierge
                  </h2>
                  <p className="mt-1.5 text-xs text-white/70 leading-relaxed">
                    Message our events desk directly to check date availability, request sample
                    menus, or schedule a private tasting.
                  </p>
                  <a
                    href={getWhatsAppUrl()}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-5 py-2.5 text-xs font-bold text-[#0A0A0A] shadow-lg transition hover:brightness-105"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>Chat on WhatsApp &bull; {brand.phoneDisplay}</span>
                  </a>
                </div>

                {/* Direct Contact Details Card — Matched to Form Height */}
                <div className="flex-1 flex flex-col justify-between rounded-2xl border border-white/10 bg-[#141210] p-5 space-y-3.5">
                  <div className="flex items-start gap-3.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#D4AF37]/35 bg-[#0A0A0A] text-[#D4AF37]">
                      <Phone className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-widest text-white/50">
                        Call Directly
                      </p>
                      <a
                        href={`tel:${brand.phoneDisplay.replace(/\s+/g, '')}`}
                        className="text-sm font-semibold text-white hover:text-[#F3DA82]"
                      >
                        {brand.phoneDisplay}
                      </a>
                      <p className="text-[11px] text-white/55">
                        {brand.founderName}, {brand.founderTitle}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#D4AF37]/35 bg-[#0A0A0A] text-[#D4AF37]">
                      <Mail className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-widest text-white/50">
                        Email Desk
                      </p>
                      <a
                        href={`mailto:${brand.email}`}
                        className="text-sm font-semibold text-white break-all hover:text-[#F3DA82]"
                      >
                        {brand.email}
                      </a>
                      <p className="text-[11px] text-white/55">
                        Proposals, RFPs &amp; corporate LPOs
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#D4AF37]/35 bg-[#0A0A0A] text-[#C8102E]">
                      <MapPin className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-widest text-white/50">
                        Location
                      </p>
                      <p className="text-sm font-semibold text-white">{brand.regionServed}</p>
                      <p className="text-[11px] text-white/55">
                        On-site catering &amp; central kitchen delivery
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#D4AF37]/35 bg-[#0A0A0A] text-[#D4AF37]">
                      <Clock className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-widest text-white/50">Hours</p>
                      <p className="text-xs text-white/85 leading-snug">{brand.hours}</p>
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>

            {/* Right Contact Form (Immediate Focus on Mobile, Compact Executive Card on Laptop) */}
            <Reveal delay={80} className="lg:col-span-7">
              <div className="flex h-full flex-col justify-center rounded-2xl border border-[#D4AF37]/30 bg-[#141210] p-4 sm:p-6 lg:p-7 shadow-2xl">
                <h2 className="text-xl sm:text-2xl font-semibold text-white">Send Us a Message</h2>
                <p className="mt-1 text-xs sm:text-sm text-white/60">
                  Tell us about your event vision, guest count, or hospitality consultancy goals.
                </p>

                {submittedTicket ? (
                  <div className="mt-6 rounded-2xl border border-emerald-400/40 bg-emerald-500/10 p-5 sm:p-6 text-center space-y-3">
                    <CheckCircle2 className="mx-auto h-10 w-10 sm:h-12 sm:w-12 text-emerald-400" />
                    <h3 className="text-lg sm:text-xl font-semibold text-white">
                      Inquiry Received!
                    </h3>
                    <p className="text-xs sm:text-sm text-white/75">
                      Reference{' '}
                      <strong className="font-mono text-[#F3DA82]">{submittedTicket}</strong>. Chef
                      Daniel&rsquo;s hospitality desk will respond shortly.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSubmittedTicket(null)}
                      className="btn-outline-gold mt-2 rounded-full px-5 py-2 text-xs font-semibold"
                    >
                      Send Another Inquiry
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="mt-5 space-y-4 sm:space-y-3.5">
                    {submitError && (
                      <div
                        role="alert"
                        className="flex items-start gap-2.5 rounded-xl border border-[#C8102E]/60 bg-[#C8102E]/15 p-3.5 text-xs text-rose-100"
                      >
                        <AlertCircle className="h-4 w-4 shrink-0 text-[#C8102E] mt-0.5" />
                        <span>{submitError}</span>
                      </div>
                    )}
                    {/* Silent bot honeypot field */}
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
                          className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.16em] text-[#D4AF37]"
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
                          className="w-full rounded-xl border border-white/15 bg-[#0A0A0A] px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#D4AF37] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="contact-phone"
                          className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.16em] text-[#D4AF37]"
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
                          className="w-full rounded-xl border border-white/15 bg-[#0A0A0A] px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#D4AF37] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label
                          htmlFor="contact-email"
                          className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.16em] text-[#D4AF37]"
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
                          className="w-full rounded-xl border border-white/15 bg-[#0A0A0A] px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#D4AF37] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="contact-topic"
                          className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.16em] text-[#D4AF37]"
                        >
                          Inquiry Subject
                        </label>
                        <select
                          id="contact-topic"
                          value={form.topic}
                          onChange={(e) => setForm({ ...form, topic: e.target.value })}
                          className="w-full rounded-xl border border-white/15 bg-[#0A0A0A] px-3.5 py-2.5 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
                        >
                          {INQUIRY_TYPES.map((t) => (
                            <option key={t} value={t} className="bg-[#0A0A0A]">
                              {t}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="contact-message"
                        className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.16em] text-[#D4AF37]"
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
                        className="w-full lg:h-24 rounded-xl border border-white/15 bg-[#0A0A0A] px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#D4AF37] focus:outline-none"
                      />
                    </div>

                    <label
                      htmlFor="contact-privacy-checkbox"
                      className="flex items-start gap-2.5 text-[11px] sm:text-xs text-white/70 cursor-pointer"
                    >
                      <input
                        id="contact-privacy-checkbox"
                        type="checkbox"
                        checked={privacyAccepted}
                        onChange={(e) => setPrivacyAccepted(e.target.checked)}
                        className="mt-0.5 rounded accent-[#D4AF37]"
                      />
                      <span>
                        I consent to {brand.shortName} using my details to respond to this inquiry
                        in accordance with the{' '}
                        <Link to="/privacy" className="text-[#F3DA82] underline hover:text-white">
                          Privacy Policy
                        </Link>
                        .
                      </span>
                    </label>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="btn-gold w-full inline-flex items-center justify-center gap-2 rounded-full py-3.5 sm:py-3 text-sm disabled:opacity-60"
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

          {/* Mobile Single-Line Scrollable Service Zones Strip */}
          <div className="lg:hidden mt-6 rounded-2xl border border-white/10 bg-[#141210] p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#D4AF37]">
              Nairobi &amp; East Africa Service Zones
            </p>
            <div className="mt-2.5 flex overflow-x-auto no-scrollbar gap-2 pb-0.5">
              {deliveryAreas.map((area) => (
                <span
                  key={area}
                  className="shrink-0 rounded-full border border-white/10 bg-[#0A0A0A] px-3 py-1.5 text-[11px] text-white/80"
                >
                  {area}
                </span>
              ))}
            </div>
          </div>

          {/* Paired Map & Regional Coverage Row (Full-Width Map on Mobile -> 7/5 Split on Laptop) */}
          <Reveal delay={100}>
            <div className="mt-6 lg:mt-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              <div className="lg:col-span-7 flex flex-col overflow-hidden rounded-2xl border border-[#D4AF37]/30 bg-[#141210] shadow-2xl">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 border-b border-white/10 px-4 py-3 sm:px-5 sm:py-3.5">
                  <div>
                    <h3 className="text-base font-semibold text-white">
                      Operating Across Nairobi &amp; East Africa
                    </h3>
                    <p className="text-[11px] sm:text-xs text-white/55">
                      Central Catering Operations &bull; Nairobi, Kenya
                    </p>
                  </div>
                  <span className="text-[11px] sm:text-xs text-[#D4AF37] font-medium">
                    On-site Events &amp; Regional Consultancy
                  </span>
                </div>
                <iframe
                  title="Dynamite Signature Catering — Nairobi, Kenya Map"
                  src={brand.googleMapsEmbedUrl}
                  className="h-56 lg:h-60 w-full flex-1"
                  style={{ border: 0, filter: 'grayscale(30%) contrast(1.05)' }}
                  allowFullScreen=""
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>

              {/* Desktop Service Coverage Zones (Paired Beside Map) */}
              <div className="hidden lg:flex lg:col-span-5 flex-col justify-between rounded-2xl border border-white/10 bg-[#141210] p-5 shadow-2xl">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D4AF37]">
                    Nairobi &amp; Regional Service Zones
                  </p>
                  <p className="mt-1.5 text-xs text-white/60 leading-relaxed">
                    Full-service mobile kitchen setups, plated gala service, and central kitchen
                    deliveries across greater Nairobi and major regional destinations.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {deliveryAreas.map((area) => (
                      <span
                        key={area}
                        className="rounded-full border border-white/10 bg-[#0A0A0A] px-3 py-1 text-xs text-white/80"
                      >
                        {area}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="mt-4 border-t border-white/10 pt-3 flex items-center justify-between text-[11px] text-white/55">
                  <span>Destination Weddings &amp; Retreats</span>
                  <span className="text-[#F3DA82] font-medium">Kenya &amp; East Africa</span>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* FAQ Accordion */}
      <FaqAccordion compact />
    </div>
  );
}
