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
    <div className="bg-[#0A0A0A] pt-28 text-white">
      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <SectionHeading
              eyebrow="Get In Touch"
              title="Speak With"
              highlight="Chef Daniel’s Concierge"
              subtitle="Planning a wedding, corporate gala, private tasting dinner, or hospitality advisory project in Nairobi or East Africa? We respond promptly."
            />
          </Reveal>

          <div className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left Contact Info & WhatsApp */}
            <Reveal className="lg:col-span-5 space-y-5">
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
                    <p className="text-xs text-white/55">{brand.founderName}, {brand.founderTitle}</p>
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
                    <p className="text-xs text-white/55">On-site catering &amp; central kitchen delivery</p>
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

              {/* Service Coverage Zones */}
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

            {/* Right Contact Form */}
            <Reveal delay={100} className="lg:col-span-7">
              <div className="rounded-3xl border border-[#D4AF37]/30 bg-[#141210] p-6 sm:p-10 shadow-2xl">
                <h2 className="text-2xl sm:text-3xl font-semibold text-white">
                  Send Us a Message
                </h2>
                <p className="mt-2 text-sm text-white/60">
                  Tell us about your event vision, guest count, or hospitality consultancy goals.
                </p>

                {submittedTicket ? (
                  <div className="mt-8 rounded-2xl border border-emerald-400/40 bg-emerald-500/10 p-6 text-center space-y-3">
                    <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400" />
                    <h3 className="text-xl font-semibold text-white">Inquiry Received!</h3>
                    <p className="text-sm text-white/75">
                      Reference <strong className="font-mono text-[#F3DA82]">{submittedTicket}</strong>.
                      Chef Daniel&rsquo;s hospitality desk will respond within a few hours.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSubmittedTicket(null)}
                      className="btn-outline-gold mt-3 rounded-full px-6 py-2.5 text-xs font-semibold"
                    >
                      Send Another Inquiry
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="mt-7 space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="contact-name"
                          className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] text-[#D4AF37]"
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
                          className="w-full rounded-xl border border-white/15 bg-[#0A0A0A] px-4 py-3 text-sm text-white placeholder:text-white/35 focus:border-[#D4AF37] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="contact-phone"
                          className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] text-[#D4AF37]"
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
                          className="w-full rounded-xl border border-white/15 bg-[#0A0A0A] px-4 py-3 text-sm text-white placeholder:text-white/35 focus:border-[#D4AF37] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="contact-email"
                          className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] text-[#D4AF37]"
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
                          className="w-full rounded-xl border border-white/15 bg-[#0A0A0A] px-4 py-3 text-sm text-white placeholder:text-white/35 focus:border-[#D4AF37] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="contact-topic"
                          className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] text-[#D4AF37]"
                        >
                          Inquiry Subject
                        </label>
                        <select
                          id="contact-topic"
                          value={form.topic}
                          onChange={(e) => setForm({ ...form, topic: e.target.value })}
                          className="w-full rounded-xl border border-white/15 bg-[#0A0A0A] px-4 py-3 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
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
                        className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] text-[#D4AF37]"
                      >
                        Message *
                      </label>
                      <textarea
                        id="contact-message"
                        rows={5}
                        required
                        placeholder="Share your anticipated event date, guest count, venue, or consultancy needs..."
                        value={form.message}
                        onChange={(e) => setForm({ ...form, message: e.target.value })}
                        className="w-full rounded-xl border border-white/15 bg-[#0A0A0A] px-4 py-3 text-sm text-white placeholder:text-white/35 focus:border-[#D4AF37] focus:outline-none"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="btn-gold w-full inline-flex items-center justify-center gap-2 rounded-full py-4 text-sm sm:text-base disabled:opacity-60"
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

          {/* Nairobi Map Embed */}
          <Reveal delay={120}>
            <div className="mt-12 overflow-hidden rounded-3xl border border-[#D4AF37]/30 bg-[#141210] shadow-2xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 px-6 py-4">
                <div>
                  <h3 className="text-lg font-semibold text-white">
                    Operating Across Nairobi &amp; East Africa
                  </h3>
                  <p className="text-xs text-white/55">
                    Central Catering Operations &bull; Nairobi, Kenya
                  </p>
                </div>
                <span className="text-xs text-[#D4AF37] font-medium">
                  On-site Events &bull; Nationwide &amp; Regional Consultancy
                </span>
              </div>
              <iframe
                title="Dynamite Signature Catering — Nairobi, Kenya Map"
                src={brand.googleMapsEmbedUrl}
                width="100%"
                height="360"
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

