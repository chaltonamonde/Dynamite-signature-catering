import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, Flame, Mail, MapPin, Phone } from 'lucide-react';
import BrandLogo from './BrandLogo';
import { SITE_CONFIG, getWhatsAppUrl } from '../config/config';
import { useCatalog } from '../context/catalogHelpers';

const CURRENT_YEAR = new Date().getFullYear();

const FOOTER_NAV = [
  { to: '/', label: 'Home' },
  { to: '/order', label: 'Order Restaurant Food' },
  { to: '/about', label: 'About Chef Daniel Evans' },
  { to: '/services', label: 'Culinary Services' },
  { to: '/gallery', label: 'Signature Gallery' },
  { to: '/booking', label: 'Book an Event' },
  { to: '/track', label: 'Track Booking & Order' },
  { to: '/checkout', label: 'Payment & Checkout' },
  { to: '/contact', label: 'Contact & Inquiries' },
];

export default function Footer() {
  const { brand } = SITE_CONFIG;
  const { services } = useCatalog();
  const [openSection, setOpenSection] = useState('');

  const toggleSection = (key) => {
    setOpenSection((prev) => (prev === key ? '' : key));
  };

  return (
    <footer className="no-print relative border-t border-[#D4AF37]/20 bg-[#070707] text-white">
      <div className="gold-hairline" />

      {/* Extra bottom padding on phones (pb-24) keeps footer cleanly clear of FloatingWhatsApp */}
      <div className="mx-auto max-w-7xl px-4 pt-10 pb-24 sm:px-6 sm:py-11 lg:py-12 lg:px-8">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-8 lg:grid-cols-12 lg:gap-8">
          {/* Brand Column */}
          <div className="lg:col-span-3 space-y-4">
            <BrandLogo showSubtitleOnMobile size="lg" />
            <p className="text-xs sm:text-[13px] leading-relaxed text-white/65">
              {brand.tagline} Crafted in Nairobi under{' '}
              <span className="text-white/90">{brand.founderName}</span> — bespoke weddings,
              corporate dining, live flame BBQ &amp; hospitality consultancy across East Africa.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/30 bg-[#141210] px-3.5 py-1.5 text-[11px] tracking-[0.2em] text-[#F3DA82] uppercase">
              <Flame className="h-3.5 w-3.5 text-[#C8102E]" />
              <span>{brand.footerSignOff}</span>
            </div>
          </div>

          {/* Explore Links — Collapsible Accordion on Mobile, Always Open md+ */}
          <div className="lg:col-span-2 border-t border-white/10 pt-4 md:border-t-0 md:pt-0">
            <button
              type="button"
              onClick={() => toggleSection('nav')}
              aria-expanded={openSection === 'nav'}
              className="flex md:hidden w-full items-center justify-between text-left"
            >
              <span className="text-xs font-semibold tracking-[0.2em] text-[#D4AF37] uppercase">
                Navigation ({FOOTER_NAV.length})
              </span>
              <ChevronDown
                className={`h-4 w-4 text-[#D4AF37] transition-transform ${
                  openSection === 'nav' ? 'rotate-180' : ''
                }`}
              />
            </button>
            <h3
              className="hidden md:block text-xs font-semibold tracking-[0.2em] text-[#D4AF37] uppercase"
              style={{ fontFamily: 'var(--font-sans)' }}
            >
              Navigation
            </h3>
            <ul
              className={`mt-3 md:mt-3.5 space-y-2 text-xs sm:text-[13px] text-white/70 ${
                openSection === 'nav' ? 'block' : 'hidden md:block'
              }`}
            >
              {FOOTER_NAV.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="transition hover:text-[#F3DA82] hover:translate-x-0.5 inline-block"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services Quick Links — Collapsible Accordion on Mobile, 2-Col Balanced Sub-Grid md+ */}
          <div className="lg:col-span-4 border-t border-white/10 pt-4 md:border-t-0 md:pt-0">
            <button
              type="button"
              onClick={() => toggleSection('services')}
              aria-expanded={openSection === 'services'}
              className="flex md:hidden w-full items-center justify-between text-left"
            >
              <span className="text-xs font-semibold tracking-[0.2em] text-[#D4AF37] uppercase">
                Our Services ({services.length})
              </span>
              <ChevronDown
                className={`h-4 w-4 text-[#D4AF37] transition-transform ${
                  openSection === 'services' ? 'rotate-180' : ''
                }`}
              />
            </button>
            <h3
              className="hidden md:block text-xs font-semibold tracking-[0.2em] text-[#D4AF37] uppercase"
              style={{ fontFamily: 'var(--font-sans)' }}
            >
              Our Services
            </h3>
            <ul
              className={`mt-3 md:mt-3.5 space-y-2 md:space-y-0 md:grid md:grid-cols-2 md:gap-x-4 md:gap-y-2 text-xs sm:text-[13px] text-white/70 ${
                openSection === 'services' ? 'block' : 'hidden md:grid'
              }`}
            >
              {services.map((service) => (
                <li key={service.id}>
                  <Link
                    to={`/services?service=${encodeURIComponent(service.id)}`}
                    className="transition hover:text-[#F3DA82]"
                  >
                    {service.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Column */}
          <div className="lg:col-span-3 border-t border-white/10 pt-4 md:border-t-0 md:pt-0">
            <h3
              className="text-xs font-semibold tracking-[0.2em] text-[#D4AF37] uppercase"
              style={{ fontFamily: 'var(--font-sans)' }}
            >
              Concierge Desk
            </h3>
            <ul className="mt-3.5 space-y-3 text-xs sm:text-[13px] text-white/75">
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#D4AF37]" />
                <div>
                  <a
                    href={`tel:${brand.phoneDisplay.replace(/\s+/g, '')}`}
                    className="hover:text-[#F3DA82]"
                  >
                    {brand.phoneDisplay}
                  </a>
                  <p className="text-[11px] text-white/45">Direct Calls &amp; WhatsApp</p>
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#D4AF37]" />
                <a href={`mailto:${brand.email}`} className="break-all hover:text-[#F3DA82]">
                  {brand.email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C8102E]" />
                <span>{brand.regionServed}</span>
              </li>
            </ul>

            <div className="mt-4 flex flex-wrap gap-2">
              <a
                href={getWhatsAppUrl()}
                target="_blank"
                rel="noreferrer"
                className="btn-outline-gold inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium"
              >
                WhatsApp Concierge
              </a>
              <Link
                to="/booking"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3.5 py-1.5 text-xs text-white/75 transition hover:border-[#D4AF37]/40 hover:text-[#F3DA82]"
              >
                Book an Event
              </Link>
            </div>

            {Object.values(brand.socials || {}).some(Boolean) && (
              <div className="mt-3 flex flex-wrap gap-2 text-[11px] text-white/60">
                {Object.entries(brand.socials)
                  .filter(([, url]) => Boolean(url))
                  .map(([network, url]) => (
                    <a
                      key={network}
                      href={url}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-full border border-white/10 px-2.5 py-1 capitalize transition hover:border-[#D4AF37]/45 hover:text-[#F3DA82]"
                    >
                      {network}
                    </a>
                  ))}
              </div>
            )}
          </div>
        </div>

        {/* Bottom Sign-off & Legal Links */}
        <div className="mt-8 border-t border-white/10 pt-6 sm:pt-5 flex flex-col sm:flex-row items-center justify-between gap-2.5 sm:gap-4 text-center sm:text-left text-[11px] sm:text-xs text-white/60">
          <p>
            &copy; {CURRENT_YEAR} {brand.shortName}. All rights reserved.
          </p>
          <p
            className="text-sm font-medium italic text-[#F3DA82]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            &ldquo;{brand.footerSignOff}&rdquo;
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link to="/privacy" className="hover:text-[#F3DA82] transition">
              Privacy Policy
            </Link>
            <span aria-hidden="true">&bull;</span>
            <Link to="/terms" className="hover:text-[#F3DA82] transition">
              Terms &amp; Conditions
            </Link>
            <span aria-hidden="true" className="hidden lg:inline">
              &bull;
            </span>
            <span className="hidden lg:inline">{brand.location}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
