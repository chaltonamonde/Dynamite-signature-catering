import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  ArrowRight,
  CalendarCheck2,
  Clock,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  ShoppingBag,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { SITE_CONFIG, getWhatsAppUrl } from '../config/config';
import { useCart } from '../context/cartHelpers';

const HEADER_INLINE_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/order', label: 'Order Food', badge: 'Live' },
  { to: '/services', label: 'Services' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/about', label: 'About' },
  { to: '/booking', label: 'Booking' },
  { to: '/contact', label: 'Contact' },
];

const SALON_MENU_LINKS = [
  { to: '/', num: '01', label: 'Home', hint: 'Editorial House' },
  { to: '/order', num: '02', label: 'Order Food', badge: 'Kitchen Open' },
  { to: '/services', num: '03', label: 'Culinary Services', hint: 'Events & Advisory' },
  { to: '/gallery', num: '04', label: 'Signature Gallery', hint: 'Plates & Reels' },
  { to: '/about', num: '05', label: 'About Chef Daniel', hint: 'Our Heritage' },
  { to: '/booking', num: '06', label: 'Book an Event', hint: 'Live KES Estimate' },
  { to: '/track', num: '07', label: 'Track Order / Booking', hint: 'DSO & DSC Codes' },
  { to: '/contact', num: '08', label: 'Contact Concierge', hint: 'Nairobi Desk' },
];

const DS_HEADER_MENU_CSS = `
.ds-hdr-bar {
  background-color: #14110d;
  background-image: linear-gradient(180deg, rgba(255, 245, 220, 0.03) 0%, rgba(11, 9, 7, 0.35) 100%);
  border-bottom: 1px solid #e0b94a;
  color: #f6efdf;
  transition: background-color 250ms ease, box-shadow 250ms ease;
}
.ds-hdr-bar::after {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  bottom: -5px;
  height: 1px;
  background: rgba(224, 185, 74, 0.36);
  pointer-events: none;
}
.ds-hdr-inner {
  transition: padding 250ms cubic-bezier(0.22, 1, 0.36, 1);
}
.ds-hdr-crest {
  width: 40px;
  height: 40px;
  border: 1.5px solid #e0b94a;
  background-color: #0b0907;
  box-shadow: 0 0 0 3px #14110d, 0 0 0 4px rgba(224, 185, 74, 0.34);
  transition: width 250ms cubic-bezier(0.22, 1, 0.36, 1),
    height 250ms cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 250ms ease;
}
@media (min-width: 640px) {
  .ds-hdr-crest {
    width: 44px;
    height: 44px;
  }
}
.ds-hdr-bar.is-scrolled .ds-hdr-crest {
  width: 34px;
  height: 34px;
  box-shadow: 0 0 0 2px #14110d, 0 0 0 3px rgba(224, 185, 74, 0.28);
}
.ds-hdr-wordmark {
  font-family: var(--font-display);
  font-size: clamp(18px, 4.7vw, 21px);
  font-weight: 600;
  line-height: 1;
  letter-spacing: clamp(2.6px, 0.9vw, 4px);
  color: #ffffff;
  transition: font-size 250ms cubic-bezier(0.22, 1, 0.36, 1),
    letter-spacing 250ms cubic-bezier(0.22, 1, 0.36, 1);
}
.ds-hdr-bar.is-scrolled .ds-hdr-wordmark {
  font-size: clamp(16.5px, 4vw, 18.5px);
  letter-spacing: clamp(2.2px, 0.7vw, 3.4px);
}
.ds-hdr-tagline-wrap {
  max-height: 20px;
  margin-top: 5px;
  opacity: 1;
  overflow: hidden;
  transition: max-height 250ms cubic-bezier(0.22, 1, 0.36, 1),
    margin-top 250ms cubic-bezier(0.22, 1, 0.36, 1),
    opacity 200ms ease;
}
.ds-hdr-bar.is-scrolled .ds-hdr-tagline-wrap {
  max-height: 0;
  margin-top: 0;
  opacity: 0;
}
.ds-hdr-tagline-rule {
  width: 12px;
  height: 1px;
  background-color: #e0b94a;
  flex-shrink: 0;
}
.ds-hdr-tagline {
  font-family: var(--font-sans);
  font-size: clamp(7.2px, 1.95vw, 8.5px);
  font-weight: 700;
  line-height: 1;
  letter-spacing: clamp(1.1px, 0.44vw, 2.2px);
  color: #e0b94a;
  text-transform: uppercase;
  white-space: nowrap;
}
.ds-hdr-icon-btn {
  min-width: 44px;
  min-height: 44px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 3px;
  cursor: pointer;
}
.ds-hdr-icon-circle {
  width: 38px;
  height: 38px;
  border-radius: 9999px;
  border: 1px solid #e0b94a;
  background-color: rgba(11, 9, 7, 0.72);
  color: #e0b94a;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: background-color 200ms ease, border-color 200ms ease, transform 150ms ease,
    box-shadow 200ms ease;
}
.ds-hdr-icon-btn:hover .ds-hdr-icon-circle,
.ds-hdr-icon-btn[aria-expanded="true"] .ds-hdr-icon-circle {
  background-color: rgba(224, 185, 74, 0.16);
  box-shadow: 0 0 0 3px rgba(224, 185, 74, 0.14);
}
.ds-hdr-icon-btn:active .ds-hdr-icon-circle {
  transform: scale(0.95);
}
.ds-hdr-navlink {
  font-family: var(--font-display);
  color: #f6efdf;
  transition: color 180ms ease, border-color 180ms ease, background-color 180ms ease;
}
.ds-hdr-navlink:hover {
  color: #e0b94a;
  background-color: rgba(224, 185, 74, 0.08);
}
.ds-hdr-navlink.is-active {
  color: #e0b94a;
  border-color: rgba(224, 185, 74, 0.55);
  background-color: rgba(224, 185, 74, 0.11);
}

/* Option 1 — Imperial Full-Screen Editorial Salon Overlay */
@keyframes dsSalonFadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}
@keyframes dsSalonRowRise {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
.ds-salon-overlay {
  background-color: #0b0907;
  background-image:
    radial-gradient(circle at 86% 12%, rgba(224, 185, 74, 0.1), transparent 48%),
    radial-gradient(circle at 12% 88%, rgba(184, 148, 47, 0.08), transparent 48%);
  color: #f6efdf;
  animation: dsSalonFadeIn 220ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
}
.ds-salon-topbar {
  background-color: #14110d;
  border-bottom: 1px solid #e0b94a;
}
.ds-salon-topbar::after {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  bottom: -5px;
  height: 1px;
  background: rgba(224, 185, 74, 0.34);
  pointer-events: none;
}
.ds-salon-link-row {
  opacity: 0;
  animation: dsSalonRowRise 340ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
}
.ds-salon-link-title {
  font-family: var(--font-display);
  color: #f6efdf;
  transition: color 200ms ease, transform 200ms ease;
}
.ds-salon-link-row:hover .ds-salon-link-title,
.ds-salon-link-row.is-active .ds-salon-link-title {
  color: #e0b94a;
}
.ds-salon-cta-gold {
  background-color: #d4a431;
  color: #14110d;
  border: 1px solid #e0b94a;
  font-weight: 700;
  transition: background-color 200ms ease, transform 150ms ease;
}
.ds-salon-cta-gold:hover {
  background-color: #e0b94a;
}
.ds-salon-cta-outline {
  background-color: #14110d;
  color: #e0b94a;
  border: 1px solid #e0b94a;
  font-weight: 600;
  transition: background-color 200ms ease, color 200ms ease;
}
.ds-salon-cta-outline:hover {
  background-color: rgba(224, 185, 74, 0.14);
  color: #ffffff;
}

/* Hide HomePage floating WhatsApp button strictly while the Salon menu is open */
html[data-ds-nav-open="true"] a[aria-label*="WhatsApp"].fixed {
  opacity: 0 !important;
  visibility: hidden !important;
  pointer-events: none !important;
}

@media (prefers-reduced-motion: reduce) {
  .ds-hdr-bar,
  .ds-hdr-inner,
  .ds-hdr-crest,
  .ds-hdr-wordmark,
  .ds-hdr-tagline-wrap,
  .ds-hdr-icon-circle,
  .ds-salon-overlay,
  .ds-salon-link-row {
    transition: none !important;
    animation: none !important;
    opacity: 1 !important;
    transform: none !important;
  }
}
`;

export default function Navbar() {
  const [menuOpenPath, setMenuOpenPath] = useState(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();
  const { totals, openDrawer } = useCart();
  const { brand } = SITE_CONFIG;

  const menuOpen = menuOpenPath === location.pathname;

  useEffect(() => {
    const onScroll = () => {
      const next = window.scrollY > 40;
      setIsScrolled((prev) => (prev === next ? prev : next));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) {
      document.documentElement.removeAttribute('data-ds-nav-open');
      return undefined;
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.setAttribute('data-ds-nav-open', 'true');

    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMenuOpenPath(null);
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      document.documentElement.removeAttribute('data-ds-nav-open');
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  const toggleMenu = () => {
    setMenuOpenPath((prev) => (prev === location.pathname ? null : location.pathname));
  };

  const closeMenu = () => setMenuOpenPath(null);

  return (
    <>
      <style>{DS_HEADER_MENU_CSS}</style>

      <header
        className={`no-print ds-hdr-bar sticky top-0 z-50 safe-top ${
          isScrolled ? 'is-scrolled shadow-[0_14px_34px_-16px_rgba(0,0,0,0.65)]' : ''
        }`}
      >
        <div
          className={`ds-hdr-inner mx-auto flex max-w-7xl items-center justify-between gap-2 sm:gap-4 px-3 sm:px-6 lg:px-8 ${
            isScrolled ? 'py-2' : 'py-2.5 sm:py-3'
          }`}
        >
          {/* Left Luxury Brand Lockup */}
          <Link
            to="/"
            onClick={closeMenu}
            aria-label="Dynamite Signature Catering Home"
            className="inline-flex items-center gap-2.5 sm:gap-3.5 min-w-0 min-h-[44px] py-0.5 pr-1 select-none"
          >
            <span className="ds-hdr-crest relative flex shrink-0 items-center justify-center overflow-hidden rounded-full">
              <img
                src="/images/logo-icon.png"
                alt="Dynamite Signature Catering logo"
                width={44}
                height={44}
                className="h-full w-full object-cover scale-[1.03]"
              />
            </span>

            <span className="flex flex-col min-w-0">
              <span className="ds-hdr-wordmark truncate">DYNAMITE</span>
              <span className="ds-hdr-tagline-wrap flex items-center gap-1.5">
                <span className="ds-hdr-tagline-rule" aria-hidden="true" />
                <span className="ds-hdr-tagline">SIGNATURE CATERING &amp; KITCHEN</span>
              </span>
            </span>
          </Link>

          {/* Desktop Center Editorial Navigation Links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-0.5 xl:gap-1.5"
          >
            {HEADER_INLINE_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `ds-hdr-navlink inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-2.5 xl:px-3.5 py-1.5 text-[13px] xl:text-[13.5px] font-medium tracking-[0.03em] whitespace-nowrap ${
                    isActive ? 'is-active' : 'border-transparent'
                  }`
                }
              >
                {item.badge && (
                  <span
                    className="h-1.5 w-1.5 rounded-full bg-[#e0b94a] shrink-0"
                    aria-hidden="true"
                  />
                )}
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>

          {/* Right Circular Gold Icon Actions (44px tap targets, 38px visual circles) */}
          <div className="flex shrink-0 items-center gap-0.5 sm:gap-1.5">
            <button
              type="button"
              onClick={() => {
                closeMenu();
                openDrawer();
              }}
              aria-label={`Open food order bag (${totals.totalItemCount} items)`}
              className="ds-hdr-icon-btn relative"
            >
              <span className="ds-hdr-icon-circle relative">
                <ShoppingBag className="h-[17px] w-[17px]" aria-hidden="true" />
                {totals.totalItemCount > 0 && (
                  <span
                    aria-hidden="true"
                    className="absolute -right-1.5 -top-1.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full border border-[#14110d] bg-[#e0b94a] px-1 text-[10px] font-bold leading-none text-[#14110d] tabular-nums"
                  >
                    {totals.totalItemCount}
                  </span>
                )}
              </span>
            </button>

            <button
              type="button"
              onClick={toggleMenu}
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              aria-controls="ds-editorial-salon-menu"
              className="ds-hdr-icon-btn"
            >
              <span className="ds-hdr-icon-circle">
                {menuOpen ? (
                  <X className="h-[18px] w-[18px]" aria-hidden="true" />
                ) : (
                  <Menu className="h-[18px] w-[18px]" aria-hidden="true" />
                )}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Option 1 — Imperial Full-Screen Editorial Salon Navigation Menu */}
      {menuOpen && (
        <div
          id="ds-editorial-salon-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Dynamite Signature Navigation Directory"
          className="no-print ds-salon-overlay fixed inset-0 z-[80] flex flex-col safe-top safe-bottom"
        >
          {/* Decorative Inset Perimeter Hairline Frame */}
          <div
            aria-hidden="true"
            className="pointer-events-none hidden sm:block absolute inset-4 rounded-2xl border border-[#e0b94a]/20"
          />

          {/* Top Bar inside Open Menu */}
          <div className="ds-salon-topbar relative z-10 shrink-0">
            <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8 py-3">
              <Link
                to="/"
                onClick={closeMenu}
                aria-label="Dynamite Signature Catering Home"
                className="inline-flex items-center gap-3 min-w-0 min-h-[44px]"
              >
                <span className="ds-hdr-crest relative flex shrink-0 items-center justify-center overflow-hidden rounded-full">
                  <img
                    src="/images/logo-icon.png"
                    alt="Dynamite Signature Catering logo"
                    width={42}
                    height={42}
                    className="h-full w-full object-cover scale-[1.03]"
                  />
                </span>
                <span className="flex flex-col min-w-0">
                  <span className="ds-hdr-wordmark truncate">DYNAMITE</span>
                  <span className="ds-hdr-tagline-wrap flex items-center gap-1.5">
                    <span className="ds-hdr-tagline-rule" aria-hidden="true" />
                    <span className="ds-hdr-tagline">PRIVATE DIRECTORY &amp; CONCIERGE</span>
                  </span>
                </span>
              </Link>

              <div className="flex items-center gap-1.5">
                {totals.totalItemCount > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      closeMenu();
                      openDrawer();
                    }}
                    aria-label={`Open food order bag (${totals.totalItemCount} items)`}
                    className="ds-hdr-icon-btn relative"
                  >
                    <span className="ds-hdr-icon-circle relative">
                      <ShoppingBag className="h-[17px] w-[17px]" aria-hidden="true" />
                      <span
                        aria-hidden="true"
                        className="absolute -right-1.5 -top-1.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full border border-[#14110d] bg-[#e0b94a] px-1 text-[10px] font-bold leading-none text-[#14110d] tabular-nums"
                      >
                        {totals.totalItemCount}
                      </span>
                    </span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={closeMenu}
                  aria-label="Close navigation menu"
                  className="ds-hdr-icon-btn"
                >
                  <span className="ds-hdr-icon-circle">
                    <X className="h-[18px] w-[18px]" aria-hidden="true" />
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* Main Scrollable Salon Body */}
          <div className="relative z-10 flex-1 overflow-y-auto">
            <div className="mx-auto max-w-7xl px-4 py-6 sm:px-8 sm:py-10 lg:px-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
                {/* Left Column: Staggered Numbered Editorial Serif Links */}
                <nav
                  aria-label="Full Screen Navigation"
                  className="lg:col-span-7 divide-y divide-[#b8942f]/20 border-y border-[#b8942f]/20"
                >
                  {SALON_MENU_LINKS.map((item, idx) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.to === '/'}
                      onClick={closeMenu}
                      style={{ animationDelay: `${idx * 35}ms` }}
                      className={({ isActive }) =>
                        `ds-salon-link-row group flex min-h-[58px] sm:min-h-[64px] items-center justify-between gap-4 py-3 px-1 sm:px-2 ${
                          isActive ? 'is-active' : ''
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <span className="flex items-center gap-3.5 sm:gap-5 min-w-0">
                            <span
                              className={`font-sans text-[11px] font-semibold tracking-[0.2em] tabular-nums shrink-0 ${
                                isActive ? 'text-[#e0b94a]' : 'text-[#b8942f]'
                              }`}
                            >
                              {item.num}
                            </span>

                            <span
                              aria-hidden="true"
                              className={`h-px shrink-0 transition-all duration-200 ${
                                isActive
                                  ? 'w-5 bg-[#e0b94a]'
                                  : 'w-0 bg-[#e0b94a] group-hover:w-4'
                              }`}
                            />

                            <span className="ds-salon-link-title truncate text-[22px] sm:text-[28px] lg:text-[30px] font-medium leading-tight">
                              {item.label}
                            </span>

                            {item.badge && (
                              <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#e0b94a]/50 bg-[#14110d] px-2 sm:px-2.5 py-0.5 text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.12em] text-[#e0b94a]">
                                <span className="h-1.5 w-1.5 rounded-full bg-[#e0b94a]" aria-hidden="true" />
                                {item.badge}
                              </span>
                            )}
                          </span>

                          <span className="flex items-center gap-3 shrink-0">
                            {item.hint && !item.badge && (
                              <span className="hidden md:inline text-[11px] font-sans uppercase tracking-[0.14em] text-[#f6efdf]/70">
                                {item.hint}
                              </span>
                            )}
                            <ArrowRight
                              className={`h-4 w-4 transition-transform duration-200 ${
                                isActive
                                  ? 'text-[#e0b94a] translate-x-0.5'
                                  : 'text-[#b8942f] group-hover:text-[#e0b94a] group-hover:translate-x-1'
                              }`}
                              aria-hidden="true"
                            />
                          </span>
                        </>
                      )}
                    </NavLink>
                  ))}
                </nav>

                {/* Right / Bottom Column: Executive Concierge Dock */}
                <aside className="lg:col-span-5 rounded-2xl border border-[#e0b94a]/30 bg-[#14110d] p-5 sm:p-7 space-y-5 shadow-[0_22px_54px_-22px_rgba(0,0,0,0.85)]">
                  <div>
                    <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#e0b94a]">
                      <span className="h-px w-5 bg-[#e0b94a]" />
                      <span>Concierge Actions</span>
                    </div>
                    <h2
                      className="mt-2 text-2xl sm:text-[26px] font-semibold text-[#ffffff] leading-snug"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      Five-Star Dining &amp; Bespoke Events
                    </h2>
                    <p className="mt-1.5 text-xs sm:text-[13px] leading-relaxed text-[#f6efdf]/85">
                      Crafted by {brand.founderName} in Nairobi. Lock an event date with a 50% deposit or order fresh kitchen plates straight to your door.
                    </p>
                  </div>

                  {/* Dual Primary CTAs */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
                    <Link
                      to="/booking"
                      onClick={closeMenu}
                      className="ds-salon-cta-gold min-h-[48px] inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-xs sm:text-sm"
                    >
                      <CalendarCheck2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Reserve Event Date</span>
                      <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                    </Link>

                    <Link
                      to="/order"
                      onClick={closeMenu}
                      className="ds-salon-cta-outline min-h-[48px] inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-xs sm:text-sm"
                    >
                      <UtensilsCrossed className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Order Fresh Kitchen Food</span>
                    </Link>
                  </div>

                  {/* Direct Hospitality Contact Matrix */}
                  <div className="space-y-3 border-t border-[#e0b94a]/20 pt-4 text-xs text-[#f6efdf]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 text-[#f6efdf]/80">
                        <Phone className="h-3.5 w-3.5 text-[#e0b94a] shrink-0" aria-hidden="true" />
                        <span>Direct Line</span>
                      </span>
                      <a
                        href={`tel:${brand.phoneDisplay.replace(/\s+/g, '')}`}
                        className="font-semibold text-[#ffffff] hover:text-[#e0b94a] transition"
                      >
                        {brand.phoneDisplay}
                      </a>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 text-[#f6efdf]/80">
                        <Clock className="h-3.5 w-3.5 text-[#e0b94a] shrink-0" aria-hidden="true" />
                        <span>Kitchen Hours</span>
                      </span>
                      <span className="font-medium text-[#f6efdf]">8:00 AM – 9:30 PM EAT</span>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 text-[#f6efdf]/80">
                        <MapPin className="h-3.5 w-3.5 text-[#e0b94a] shrink-0" aria-hidden="true" />
                        <span>Coverage</span>
                      </span>
                      <span className="font-medium text-[#f6efdf]">Nairobi &amp; East Africa</span>
                    </div>

                    <a
                      href={getWhatsAppUrl()}
                      target="_blank"
                      rel="noreferrer"
                      onClick={closeMenu}
                      className="mt-1 flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full border border-[#e0b94a]/45 bg-[#0b0907] px-4 py-2.5 text-xs font-semibold text-[#e0b94a] hover:border-[#e0b94a] hover:bg-[#e0b94a]/10 transition"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      <span>Chat on WhatsApp Concierge</span>
                    </a>
                  </div>
                </aside>
              </div>
            </div>
          </div>

          {/* Bottom Safe Sign-off Strip */}
          <div className="relative z-10 border-t border-[#e0b94a]/20 bg-[#14110d] px-4 py-3 sm:px-6 lg:px-8">
            <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#e0b94a]">
              <span>Dynamite Signature Catering &bull; Eat Well. Live Well.</span>
              <span className="text-[#f6efdf]/75">Nairobi, Kenya</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
