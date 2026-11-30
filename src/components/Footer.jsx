import { Link } from 'react-router-dom';
import { Flame, Mail, MapPin, Phone, Shield } from 'lucide-react';
import BrandLogo from './BrandLogo';
import { SITE_CONFIG, getWhatsAppUrl } from '../config/config';

const CURRENT_YEAR = new Date().getFullYear();

export default function Footer() {
  const { brand, services } = SITE_CONFIG;

  return (
    <footer className="no-print relative border-t border-[#D4AF37]/20 bg-[#070707] text-white">
      <div className="gold-hairline" />

      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div className="space-y-5">
            <BrandLogo />
            <p className="text-sm leading-relaxed text-white/65">
              {brand.tagline} Crafted in Nairobi under the leadership of{' '}
              <span className="text-white/90">{brand.founderName}</span>, delivering bespoke
              weddings, executive corporate catering, live flame BBQ, and hospitality consultancy
              across East Africa.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/30 bg-[#141210] px-4 py-2 text-xs tracking-[0.2em] text-[#F3DA82] uppercase">
              <Flame className="h-3.5 w-3.5 text-[#C8102E]" />
              <span>{brand.footerSignOff}</span>
            </div>
          </div>

          {/* Explore Links */}
          <div>
            <h3 className="text-sm font-semibold tracking-[0.2em] text-[#D4AF37] uppercase" style={{ fontFamily: 'var(--font-sans)' }}>
              Navigation
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-white/70">
              {[
                { to: '/', label: 'Home' },
                { to: '/about', label: 'About Chef Daniel Evans' },
                { to: '/services', label: 'Culinary Services' },
                { to: '/gallery', label: 'Signature Gallery' },
                { to: '/booking', label: 'Book an Event' },
                { to: '/checkout', label: 'Payment & Checkout' },
                { to: '/contact', label: 'Contact & Inquiries' },
              ].map((link) => (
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

          {/* Services Quick Links */}
          <div>
            <h3 className="text-sm font-semibold tracking-[0.2em] text-[#D4AF37] uppercase" style={{ fontFamily: 'var(--font-sans)' }}>
              Our 8 Services
            </h3>
            <ul className="mt-5 space-y-2.5 text-sm text-white/70">
              {services.map((service) => (
                <li key={service.id}>
                  <Link
                    to="/services"
                    className="transition hover:text-[#F3DA82]"
                  >
                    {service.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Column */}
          <div>
            <h3 className="text-sm font-semibold tracking-[0.2em] text-[#D4AF37] uppercase" style={{ fontFamily: 'var(--font-sans)' }}>
              Concierge Desk
            </h3>
            <ul className="mt-5 space-y-4 text-sm text-white/75">
              <li className="flex items-start gap-3">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#D4AF37]" />
                <div>
                  <a href={`tel:${brand.phoneDisplay.replace(/\s+/g, '')}`} className="hover:text-[#F3DA82]">
                    {brand.phoneDisplay}
                  </a>
                  <p className="text-xs text-white/45">Direct Calls &amp; WhatsApp</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#D4AF37]" />
                <a href={`mailto:${brand.email}`} className="break-all hover:text-[#F3DA82]">
                  {brand.email}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C8102E]" />
                <span>{brand.regionServed}</span>
              </li>
            </ul>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={getWhatsAppUrl()}
                target="_blank"
                rel="noreferrer"
                className="btn-outline-gold inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium"
              >
                WhatsApp Concierge
              </a>
              <Link
                to="/admin"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-4 py-2 text-xs text-white/60 transition hover:border-[#D4AF37]/40 hover:text-[#F3DA82]"
              >
                <Shield className="h-3.5 w-3.5" />
                Admin Portal
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Sign-off */}
        <div className="mt-14 border-t border-white/10 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/50">
          <p>
            &copy; {CURRENT_YEAR} {brand.fullName}. All rights reserved.
          </p>
          <p className="text-sm font-medium italic text-[#F3DA82]" style={{ fontFamily: 'var(--font-display)' }}>
            &ldquo;{brand.footerSignOff}&rdquo;
          </p>
          <p>Led by {brand.founderName} &bull; {brand.location}</p>
        </div>
      </div>
    </footer>
  );
}
