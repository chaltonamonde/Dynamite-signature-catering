import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { CalendarCheck2, Menu, MessageCircle, Shield, X } from 'lucide-react';
import BrandLogo from './BrandLogo';
import { getWhatsAppUrl } from '../config/config';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/services', label: 'Services' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/booking', label: 'Booking' },
  { to: '/checkout', label: 'Payment' },
  { to: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpenPath, setMobileOpenPath] = useState(null);
  const location = useLocation();
  const isHome = location.pathname === '/';
  const mobileOpen = mobileOpenPath === location.pathname;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const toggleMobile = () => {
    setMobileOpenPath((prev) => (prev === location.pathname ? null : location.pathname));
  };

  const closeMobile = () => setMobileOpenPath(null);

  const solidHeader = scrolled || !isHome || mobileOpen;

  return (
    <header
      className={`no-print fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        solidHeader
          ? 'bg-[#0A0A0A]/94 backdrop-blur-xl border-b border-[#D4AF37]/20 shadow-[0_10px_40px_rgba(0,0,0,0.6)] py-2.5'
          : 'bg-gradient-to-b from-[#0A0A0A]/85 via-[#0A0A0A]/40 to-transparent py-3.5 sm:py-4 lg:py-3.5'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3.5 sm:px-6 lg:px-8">
        <Link
          to="/"
          onClick={closeMobile}
          aria-label="Dynamite Signature Catering Home"
          className="min-w-0"
        >
          <BrandLogo />
        </Link>

        {/* Desktop Navigation */}
        <nav
          className="hidden lg:flex items-center gap-4 xl:gap-7"
          aria-label="Primary Navigation"
        >
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `relative py-1 text-[13px] xl:text-sm font-medium tracking-wide transition-colors ${
                  isActive ? 'text-[#F3DA82]' : 'text-white/80 hover:text-[#F3DA82]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span>{item.label}</span>
                  <span
                    className={`absolute inset-x-0 -bottom-1 h-[1.5px] bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent transition-opacity duration-300 ${
                      isActive ? 'opacity-100' : 'opacity-0'
                    }`}
                  />
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Desktop Right Actions */}
        <div className="hidden lg:flex shrink-0 items-center gap-2 xl:gap-3">
          <Link
            to="/admin"
            title="Admin Dashboard"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-2.5 py-1.5 xl:px-3 xl:py-2 text-xs font-medium text-white/70 transition hover:border-[#D4AF37]/50 hover:text-[#F3DA82]"
          >
            <Shield className="h-3.5 w-3.5" />
            <span>Admin</span>
          </Link>
          <Link
            to="/booking"
            className="btn-gold inline-flex items-center gap-1.5 xl:gap-2 rounded-full px-4 py-2 xl:px-5 text-xs xl:text-sm whitespace-nowrap"
          >
            <CalendarCheck2 className="h-3.5 w-3.5 xl:h-4 xl:w-4" />
            <span>Book Now</span>
          </Link>
        </div>

        {/* Mobile Right Actions (Compact & Breathable on 320px–430px) */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2 lg:hidden">
          <Link
            to="/booking"
            onClick={closeMobile}
            className="btn-gold rounded-full px-3.5 py-2 text-[11px] sm:px-4 sm:text-xs whitespace-nowrap"
          >
            Book Now
          </Link>
          <button
            type="button"
            onClick={toggleMobile}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="inline-flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl border border-[#D4AF37]/30 bg-[#141210] text-[#F3DA82]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Scrollable Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden max-h-[calc(100dvh-3.75rem)] overflow-y-auto border-t border-[#D4AF37]/20 bg-[#0A0A0A]/98 backdrop-blur-xl">
          <nav
            className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4 sm:px-6"
            aria-label="Mobile Navigation"
          >
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={closeMobile}
                className={({ isActive }) =>
                  `rounded-xl px-4 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-[#D4AF37]/15 text-[#F3DA82] border border-[#D4AF37]/30'
                      : 'text-white/80 hover:bg-white/5 hover:text-white'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}

            <div className="my-2 gold-hairline" />

            <Link
              to="/admin"
              onClick={closeMobile}
              className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-medium text-white/70 hover:bg-white/5 hover:text-[#F3DA82]"
            >
              <Shield className="h-4 w-4 text-[#D4AF37]" />
              <span>Admin Dashboard (Demo)</span>
            </Link>

            <div className="mt-2 grid grid-cols-2 gap-2.5 pt-2 border-t border-white/10">
              <Link
                to="/booking"
                onClick={closeMobile}
                className="btn-gold inline-flex items-center justify-center gap-1.5 rounded-full py-2.5 text-xs"
              >
                <CalendarCheck2 className="h-3.5 w-3.5" />
                <span>Book Event</span>
              </Link>
              <a
                href={getWhatsAppUrl()}
                target="_blank"
                rel="noreferrer"
                onClick={closeMobile}
                className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#25D366]/45 bg-[#0F1E15] py-2.5 text-xs font-semibold text-[#25D366]"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span>WhatsApp</span>
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
