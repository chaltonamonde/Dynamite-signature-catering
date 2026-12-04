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
    <footer className="no-print relative border-t border-line bg-ink text-bg safe-bottom">
      <div className="mx-auto max-w-7xl px-4 pt-10 pb-12 sm:px-6 sm:py-12 lg:px-8">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-8 lg:grid-cols-12 lg:gap-8">
          {/* Brand Column */}
          <div className="lg:col-span-3 space-y-4">
            <BrandLogo showSubtitleOnMobile size="lg" variant="dark" />
            <p className="text-xs sm:text-[13px] leading-relaxed text-bg/80">
              {brand.tagline} Crafted in Nairobi under{' '}
              <span className="text-card font-medium">{brand.founderName}</span> — bespoke weddings,
              corporate dining, live flame BBQ &amp; hospitality consultancy across East Africa.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-ink px-3.5 py-1.5 text-[11px] tracking-[0.16em] text-gold uppercase">
              <Flame className="h-3.5 w-3.5 text-gold" />
              <span>{brand.footerSignOff}</span>
            </div>
          </div>

          {/* Explore Links — Collapsible Accordion on Mobile, Always Open md+ */}
          <div className="lg:col-span-2 border-t border-bg/15 pt-4 md:border-t-0 md:pt-0">
            <button
              type="button"
              onClick={() => toggleSection('nav')}
              aria-expanded={openSection === 'nav'}
              className="flex md:hidden w-full min-h-[48px] items-center justify-between text-left"
            >
              <span className="text-xs font-semibold tracking-[0.2em] text-gold uppercase">
                Navigation ({FOOTER_NAV.length})
              </span>
              <ChevronDown
                className={`h-4 w-4 text-gold transition-transform ${
                  openSection === 'nav' ? 'rotate-180' : ''
                }`}
              />
            </button>
            <h3
              className="hidden md:block text-xs font-semibold tracking-[0.2em] text-gold uppercase"
              style={{ fontFamily: 'var(--font-sans)' }}
            >
              Navigation
            </h3>
            <ul
              className={`mt-3 md:mt-3.5 space-y-2 text-xs sm:text-[13px] text-bg/80 ${
                openSection === 'nav' ? 'block' : 'hidden md:block'
              }`}
            >
              {FOOTER_NAV.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="inline-block py-1 transition hover:text-gold"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services Quick Links — Collapsible Accordion on Mobile, 2-Col Balanced Sub-Grid md+ */}
          <div className="lg:col-span-4 border-t border-bg/15 pt-4 md:border-t-0 md:pt-0">
            <button
              type="button"
              onClick={() => toggleSection('services')}
              aria-expanded={openSection === 'services'}
              className="flex md:hidden w-full min-h-[48px] items-center justify-between text-left"
            >
              <span className="text-xs font-semibold tracking-[0.2em] text-gold uppercase">
                Our Services ({services.length})
              </span>
              <ChevronDown
                className={`h-4 w-4 text-gold transition-transform ${
                  openSection === 'services' ? 'rotate-180' : ''
                }`}
              />
            </button>
            <h3
              className="hidden md:block text-xs font-semibold tracking-[0.2em] text-gold uppercase"
              style={{ fontFamily: 'var(--font-sans)' }}
            >
              Our Services
            </h3>
            <ul
              className={`mt-3 md:mt-3.5 space-y-2 md:space-y-0 md:grid md:grid-cols-2 md:gap-x-4 md:gap-y-2 text-xs sm:text-[13px] text-bg/80 ${
                openSection === 'services' ? 'block' : 'hidden md:grid'
              }`}
            >
              {services.map((service) => (
                <li key={service.id}>
                  <Link
                    to={`/services?service=${encodeURIComponent(service.id)}`}
                    className="inline-block py-0.5 transition hover:text-gold"
                  >
                    {service.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Column */}
          <div className="lg:col-span-3 border-t border-bg/15 pt-4 md:border-t-0 md:pt-0">
            <h3
              className="text-xs font-semibold tracking-[0.2em] text-gold uppercase"
              style={{ fontFamily: 'var(--font-sans)' }}
            >
              Concierge Desk
            </h3>
            <ul className="mt-3.5 space-y-3 text-xs sm:text-[13px] text-bg/85">
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <div>
                  <a
                    href={`tel:${brand.phoneDisplay.replace(/\s+/g, '')}`}
                    className="hover:text-gold transition"
                  >
                    {brand.phoneDisplay}
                  </a>
                  <p className="text-[11px] text-bg/65">Direct Calls &amp; WhatsApp</p>
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <a href={`mailto:${brand.email}`} className="break-all hover:text-gold transition">
                  {brand.email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <span>{brand.regionServed}</span>
              </li>
            </ul>

            <div className="mt-4 flex flex-wrap gap-2">
              <a
                href={getWhatsAppUrl()}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-gold/50 px-4 py-2 text-xs font-medium text-gold transition hover:bg-gold hover:text-ink"
              >
                WhatsApp Concierge
              </a>
              <Link
                to="/booking"
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-bg/25 px-4 py-2 text-xs text-bg transition hover:border-gold hover:text-gold"
              >
                Book an Event
              </Link>
            </div>

            {Object.values(brand.socials || {}).some(Boolean) && (
              <div className="mt-3 flex flex-wrap gap-2 text-[11px] text-bg/75">
                {Object.entries(brand.socials)
                  .filter(([, url]) => Boolean(url))
                  .map(([network, url]) => (
                    <a
                      key={network}
                      href={url}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-full border border-bg/20 px-2.5 py-1 capitalize transition hover:border-gold hover:text-gold"
                    >
                      {network}
                    </a>
                  ))}
              </div>
            )}
          </div>
        </div>

        {/* Bottom Sign-off & Legal Links */}
        <div className="mt-8 border-t border-bg/15 pt-6 sm:pt-5 flex flex-col sm:flex-row items-center justify-between gap-2.5 sm:gap-4 text-center sm:text-left text-[11px] sm:text-xs text-bg/75">
          <p>
            &copy; {CURRENT_YEAR} {brand.shortName}. All rights reserved.
          </p>
          <p
            className="text-sm font-medium italic text-gold"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            &ldquo;{brand.footerSignOff}&rdquo;
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link to="/privacy" className="hover:text-gold transition">
              Privacy Policy
            </Link>
            <span aria-hidden="true">&bull;</span>
            <Link to="/terms" className="hover:text-gold transition">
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
