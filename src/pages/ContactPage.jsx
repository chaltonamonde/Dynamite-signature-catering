import { useState } from 'react';
import {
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
  });
  const [submitting, setSubmitting] = useState(false);
  const [submittedTicket, setSubmittedTicket] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    // TODO: Wire submitContactInquiry in src/services/paymentHandlers.js to Resend / Backend API
    const result = await submitContactInquiry(form);
    setSubmitting(false);
    if (result.ok) {
      setSubmittedTicket(result.ticketId);
      setForm({
        name: '',
        email: '',
        phone: '',
        topic: INQUIRY_TYPES[0],
        message: '',
      });
    }
  };

  return (
    <div className="bg-[#0A0A0A] pt-20 sm:pt-28 text-white">
      <section className="py-8 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <SectionHeading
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
                <span className="text-[10px] text-white/55">0763 645 179</span>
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

          <div className="mt-4 lg:mt-14 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
            {/* Desktop Left Contact Info & WhatsApp Column (Hidden on mobile where Quick Bar sits above) */}
            <Reveal className="hidden lg:block lg:col-span-5 space-y-5">
              {/* Direct WhatsApp Card */}
              <div className="rounded-3xl border border-[#25D366]/35 bg-gradient-to-br from-[#0F1E15] to-[#12100E] p-7">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#25D366]/15 px-3 py-1 text-xs font-semibold text-[#25D366]">
                  Fastest Response
                </span>
                <h2 className="mt-3 text-2xl font-semibold text-white">
                  Instant WhatsApp Concierge
                </h2>
                <p className="mt-2 text-sm text-white/70 leading-relaxed">
                  Message our events desk directly on WhatsApp to check date availability, request
                  sample menus, or schedule a private tasting.
                </p>
                <a
                  href={getWhatsAppUrl()}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-5 inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-[#25D366] px-6 py-3.5 text-sm font-bold text-[#0A0A0A] shadow-lg transition hover:brightness-105"
                >
                  <MessageCircle className="h-5 w-5" />
                  <span>Chat on WhatsApp &bull; {brand.phoneDisplay}</span>
                </a>
              </div>

              {/* Contact Cards */}
              <div className="rounded-3xl border border-white/10 bg-[#141210] p-7 space-y-5">
                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#D4AF37]/35 bg-[#0A0A0A] text-[#D4AF37]">
                    <Phone className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-widest text-white/50">Call Directly</p>
                    <a
                      href={`tel:${brand.phoneDisplay.replace(/\s+/g, '')}`}
                      className="text-base font-semibold text-white hover:text-[#F3DA82]"
                    >
                      {brand.phoneDisplay}
                    </a>
                    <p className="text-xs text-white/55">
                      {brand.founderName}, {brand.founderTitle}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#D4AF37]/35 bg-[#0A0A0A] text-[#D4AF37]">
                    <Mail className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-widest text-white/50">Email Desk</p>
                    <a
                      href={`mailto:${brand.email}`}
                      className="text-base font-semibold text-white break-all hover:text-[#F3DA82]"
                    >
                      {brand.email}
                    </a>
                    <p className="text-xs text-white/55">Proposals, RFPs &amp; corporate LPOs</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#D4AF37]/35 bg-[#0A0A0A] text-[#C8102E]">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-widest text-white/50">Location</p>
                    <p className="text-base font-semibold text-white">{brand.regionServed}</p>
                    <p className="text-xs text-white/55">
                      On-site catering &amp; central kitchen delivery
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#D4AF37]/35 bg-[#0A0A0A] text-[#D4AF37]">
                    <Clock className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-widest text-white/50">Hours</p>
                    <p className="text-sm text-white/85">{brand.hours}</p>
                  </div>
                </div>
              </div>

              {/* Desktop Service Coverage Zones */}
              <div className="rounded-3xl border border-white/10 bg-[#141210] p-6">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D4AF37]">
                  Nairobi &amp; Regional Service Zones
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {deliveryAreas.map((area) => (
                    <span
                      key={area}
                      className="rounded-full border border-white/10 bg-[#0A0A0A] px-3 py-1 text-xs text-white/75"
                    >
                      {area}
                    </span>
                  ))}
                </div>
              </div>
            </Reveal>

            {/* Right Contact Form (Immediate Focus on Mobile) */}
            <Reveal delay={80} className="lg:col-span-7">
              <div className="rounded-2xl sm:rounded-3xl border border-[#D4AF37]/30 bg-[#141210] p-4 sm:p-10 shadow-2xl">
                <h2 className="text-xl sm:text-3xl font-semibold text-white">
                  Send Us a Message
                </h2>
                <p className="mt-1 sm:mt-2 text-xs sm:text-sm text-white/60">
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
                  <form onSubmit={handleSubmit} className="mt-5 sm:mt-7 space-y-4 sm:space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                      <div>
                        <label
                          htmlFor="contact-name"
                          className="mb-1.5 sm:mb-2 block text-xs font-semibold uppercase tracking-[0.16em] text-[#D4AF37]"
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
                          className="w-full rounded-xl border border-white/15 bg-[#0A0A0A] px-3.5 py-2.5 sm:px-4 sm:py-3 text-sm text-white placeholder:text-white/35 focus:border-[#D4AF37] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="contact-phone"
                          className="mb-1.5 sm:mb-2 block text-xs font-semibold uppercase tracking-[0.16em] text-[#D4AF37]"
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
                          className="w-full rounded-xl border border-white/15 bg-[#0A0A0A] px-3.5 py-2.5 sm:px-4 sm:py-3 text-sm text-white placeholder:text-white/35 focus:border-[#D4AF37] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                      <div>
                        <label
                          htmlFor="contact-email"
                          className="mb-1.5 sm:mb-2 block text-xs font-semibold uppercase tracking-[0.16em] text-[#D4AF37]"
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
                          className="w-full rounded-xl border border-white/15 bg-[#0A0A0A] px-3.5 py-2.5 sm:px-4 sm:py-3 text-sm text-white placeholder:text-white/35 focus:border-[#D4AF37] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="contact-topic"
                          className="mb-1.5 sm:mb-2 block text-xs font-semibold uppercase tracking-[0.16em] text-[#D4AF37]"
                        >
                          Inquiry Subject
                        </label>
                        <select
                          id="contact-topic"
                          value={form.topic}
                          onChange={(e) => setForm({ ...form, topic: e.target.value })}
                          className="w-full rounded-xl border border-white/15 bg-[#0A0A0A] px-3.5 py-2.5 sm:px-4 sm:py-3 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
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
                        className="mb-1.5 sm:mb-2 block text-xs font-semibold uppercase tracking-[0.16em] text-[#D4AF37]"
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
                        className="w-full rounded-xl border border-white/15 bg-[#0A0A0A] px-3.5 py-2.5 sm:px-4 sm:py-3 text-sm text-white placeholder:text-white/35 focus:border-[#D4AF37] focus:outline-none"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="btn-gold w-full inline-flex items-center justify-center gap-2 rounded-full py-3.5 sm:py-4 text-sm sm:text-base disabled:opacity-60"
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

          {/* Nairobi Map Embed — Sleeker Height on Mobile */}
          <Reveal delay={100}>
            <div className="mt-6 sm:mt-12 overflow-hidden rounded-2xl sm:rounded-3xl border border-[#D4AF37]/30 bg-[#141210] shadow-2xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 border-b border-white/10 px-4 py-3.5 sm:px-6 sm:py-4">
                <div>
                  <h3 className="text-base sm:text-lg font-semibold text-white">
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
                className="h-56 sm:h-[360px] w-full"
                style={{ border: 0, filter: 'grayscale(30%) contrast(1.05)' }}
                allowFullScreen=""
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </Reveal>
        </div>
      </section>

      {/* FAQ Accordion */}
      <FaqAccordion compact />
    </div>
  );
}
