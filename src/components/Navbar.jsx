import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  CalendarCheck2,
  ChevronRight,
  Menu,
  MessageCircle,
  Search,
  ShoppingBag,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import BrandLogo from './BrandLogo';
import { getWhatsAppUrl } from '../config/config';
import { useCart } from '../context/cartHelpers';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/order', label: 'Order Food', badge: 'Live' },
  { to: '/services', label: 'Services' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/about', label: 'About' },
  { to: '/booking', label: 'Booking' },
  { to: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpenPath, setMobileOpenPath] = useState(null);
  const location = useLocation();
  const { totals, openDrawer } = useCart();
  const isHome = location.pathname === '/';
  const mobileOpen = mobileOpenPath === location.pathname;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMobileOpenPath(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const toggleMobile = () => {
    setMobileOpenPath((prev) => (prev === location.pathname ? null : location.pathname));
  };

  const closeMobile = () => setMobileOpenPath(null);

  const solidHeader = scrolled || !isHome || mobileOpen;

  return (
    <header
      className={`no-print fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        solidHeader
          ? 'bg-[#0A0A0A]/90 backdrop-blur-2xl border-b border-[#D4AF37]/22 shadow-[0_12px_44px_rgba(0,0,0,0.72)] py-2.5'
          : 'bg-gradient-to-b from-[#0A0A0A]/88 via-[#0A0A0A]/45 to-transparent py-3 sm:py-4'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Brand Logo (Generous Unblocked Space on Every Phone & Laptop) */}
        <Link
          to="/"
          onClick={closeMobile}
          aria-label="Dynamite Signature Catering Home"
          className="min-w-0 flex-1 lg:flex-initial pr-1"
        >
          <BrandLogo />
        </Link>

        {/* Desktop Floating Glass Navigation Pill */}
        <nav
          className="hidden lg:flex items-center gap-0.5 rounded-full border border-white/10 bg-[#141210]/75 px-1.5 py-1 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
          aria-label="Primary Navigation"
        >
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `inline-flex items-center gap-1.5 rounded-full px-3 xl:px-3.5 py-1.5 text-xs xl:text-[13px] font-medium tracking-wide whitespace-nowrap transition-all duration-200 ${
                  isActive
                    ? 'border border-[#D4AF37]/40 bg-[#D4AF37]/16 text-[#F3DA82] shadow-[0_0_18px_rgba(212,175,55,0.14)]'
                    : 'border border-transparent text-white/80 hover:bg-white/6 hover:text-[#F3DA82]'
                }`
              }
            >
              {item.badge && (
                <span className="h-1.5 w-1.5 rounded-full bg-[#C8102E] animate-pulse" aria-hidden="true" />
              )}
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Desktop Right Luxury Action Dock */}
        <div className="hidden lg:flex shrink-0 items-center gap-2.5">
          <button
            type="button"
            onClick={openDrawer}
            aria-label={`Open food order bag (${totals.totalItemCount} items)`}
            className={`relative inline-flex h-10 items-center justify-center gap-2 rounded-full border backdrop-blur-xl transition-all duration-200 ${
              totals.totalItemCount > 0
                ? 'border-[#D4AF37]/60 bg-[#D4AF37]/15 px-3.5 text-[#F3DA82] shadow-[0_0_20px_rgba(212,175,55,0.2)] hover:bg-[#D4AF37]/25'
                : 'w-10 border-white/15 bg-[#141210]/85 text-white/85 hover:border-[#D4AF37]/60 hover:text-[#F3DA82]'
            }`}
          >
            <ShoppingBag className="h-4 w-4" />
            {totals.totalItemCount > 0 && (
              <span className="text-xs font-bold tabular-nums text-white">
                {totals.totalItemCount}
              </span>
            )}
          </button>

          <Link
            to="/booking"
            className="btn-gold inline-flex items-center gap-1.5 xl:gap-2 rounded-full px-4 py-2 xl:px-5 text-xs xl:text-sm whitespace-nowrap"
          >
            <CalendarCheck2 className="h-3.5 w-3.5 xl:h-4 xl:w-4" />
            <span>Book Event</span>
          </Link>
        </div>

        {/* Mobile Right Actions: Clean 2-Icon Luxury Pair (Never Blocks Brand Name!) */}
        <div className="flex shrink-0 items-center gap-2 lg:hidden">
          <button
            type="button"
            onClick={() => {
              closeMobile();
              openDrawer();
            }}
            aria-label={`Open food order bag (${totals.totalItemCount} items)`}
            className={`relative inline-flex h-10 w-10 items-center justify-center rounded-full border backdrop-blur-md transition active:scale-95 ${
              totals.totalItemCount > 0
                ? 'border-[#D4AF37]/65 bg-[#D4AF37]/15 text-[#F3DA82] shadow-[0_0_16px_rgba(212,175,55,0.22)]'
                : 'border-white/15 bg-[#141210]/90 text-[#F3DA82] hover:border-[#D4AF37]/50'
            }`}
          >
            <ShoppingBag className="h-4 w-4" />
            {totals.totalItemCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-[#C8102E] px-1 text-[10px] font-bold text-white shadow-md tabular-nums">
                {totals.totalItemCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={toggleMobile}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className={`inline-flex h-10 w-10 items-center justify-center rounded-full border backdrop-blur-md transition active:scale-95 ${
              mobileOpen
                ? 'border-[#D4AF37]/65 bg-[#D4AF37]/18 text-[#F3DA82]'
                : 'border-white/15 bg-[#141210]/90 text-white hover:border-[#D4AF37]/50 hover:text-[#F3DA82]'
            }`}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Luxury Frosted Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden max-h-[calc(100dvh-3.9rem)] overflow-y-auto border-t border-[#D4AF37]/25 bg-[#0A0908]/98 backdrop-blur-2xl shadow-[0_24px_60px_rgba(0,0,0,0.9)]">
          <div className="gold-hairline opacity-60" />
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
                  `flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-medium transition ${
                    isActive
                      ? 'border border-[#D4AF37]/40 bg-[#D4AF37]/14 text-[#F3DA82]'
                      : 'border border-transparent text-white/85 hover:bg-white/5 hover:text-white'
                  }`
                }
              >
                <span className="inline-flex items-center gap-2.5">
                  <span>{item.label}</span>
                  {item.badge && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#C8102E]/45 bg-[#C8102E]/18 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-rose-200">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#C8102E] animate-pulse" />
                      Fresh Menu
                    </span>
                  )}
                </span>
                <ChevronRight className="h-4 w-4 text-white/35" />
              </NavLink>
            ))}

            <NavLink
              to="/track"
              onClick={closeMobile}
              className={({ isActive }) =>
                `flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-medium transition ${
                  isActive
                    ? 'border border-[#D4AF37]/40 bg-[#D4AF37]/14 text-[#F3DA82]'
                    : 'border border-transparent text-white/75 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              <span className="inline-flex items-center gap-2">
                <Search className="h-3.5 w-3.5 text-[#D4AF37]" />
                <span>Track Booking or Food Order</span>
              </span>
              <ChevronRight className="h-4 w-4 text-white/35" />
            </NavLink>

            <div className="mt-2.5 grid grid-cols-2 gap-2.5 border-t border-white/10 pt-3.5">
              <Link
                to="/order"
                onClick={closeMobile}
                className="btn-gold inline-flex items-center justify-center gap-1.5 rounded-full py-3 text-xs"
              >
                <UtensilsCrossed className="h-3.5 w-3.5" />
                <span>Order Food</span>
              </Link>
              <Link
                to="/booking"
                onClick={closeMobile}
                className="btn-outline-gold inline-flex items-center justify-center gap-1.5 rounded-full py-3 text-xs font-semibold"
              >
                <CalendarCheck2 className="h-3.5 w-3.5" />
                <span>Book Event</span>
              </Link>
              <a
                href={getWhatsAppUrl()}
                target="_blank"
                rel="noreferrer"
                onClick={closeMobile}
                className="col-span-2 inline-flex items-center justify-center gap-1.5 rounded-full border border-[#25D366]/45 bg-[#0F1E15] py-2.5 text-xs font-semibold text-[#25D366]"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span>WhatsApp Concierge</span>
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
