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
  const [mobileOpenPath, setMobileOpenPath] = useState(null);
  const location = useLocation();
  const { totals, openDrawer } = useCart();
  const mobileOpen = mobileOpenPath === location.pathname;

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

  return (
    <header className="no-print sticky top-0 z-50 safe-top bg-card/95 backdrop-blur-md border-b border-line transition-colors duration-200">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link
          to="/"
          onClick={closeMobile}
          aria-label="Dynamite Signature Catering Home"
          className="min-w-0 flex-1 lg:flex-initial pr-1 min-h-[48px] inline-flex items-center"
        >
          <BrandLogo variant="light" />
        </Link>

        {/* Desktop Corporate Navigation */}
        <nav
          className="hidden lg:flex items-center gap-1"
          aria-label="Primary Navigation"
        >
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs xl:text-[13px] font-medium tracking-wide whitespace-nowrap transition-colors duration-150 ${
                  isActive
                    ? 'border border-gold bg-bg text-goldtext font-semibold'
                    : 'border border-transparent text-muted hover:bg-bg hover:text-ink'
                }`
              }
            >
              {item.badge && (
                <span className="h-1.5 w-1.5 rounded-full bg-gold" aria-hidden="true" />
              )}
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Desktop Right Action Dock */}
        <div className="hidden lg:flex shrink-0 items-center gap-2.5">
          <button
            type="button"
            onClick={openDrawer}
            aria-label={`Open food order bag (${totals.totalItemCount} items)`}
            className={`relative inline-flex h-11 min-w-[44px] items-center justify-center gap-2 rounded-full border transition-colors duration-150 ${
              totals.totalItemCount > 0
                ? 'border-gold bg-bg px-3.5 text-goldtext font-semibold hover:bg-gold/15'
                : 'border-line bg-card px-3 text-ink hover:border-gold hover:text-goldtext'
            }`}
          >
            <ShoppingBag className="h-4 w-4" />
            {totals.totalItemCount > 0 && (
              <span className="text-xs font-bold tabular-nums text-ink">
                {totals.totalItemCount}
              </span>
            )}
          </button>

          <Link
            to="/booking"
            className="btn-gold inline-flex h-11 items-center gap-1.5 xl:gap-2 rounded-full px-4 xl:px-5 text-xs xl:text-sm whitespace-nowrap"
          >
            <CalendarCheck2 className="h-3.5 w-3.5 xl:h-4 xl:w-4" />
            <span>Book Event</span>
          </Link>
        </div>

        {/* Mobile Right Actions (48px min tap targets) */}
        <div className="flex shrink-0 items-center gap-2 lg:hidden">
          <button
            type="button"
            onClick={() => {
              closeMobile();
              openDrawer();
            }}
            aria-label={`Open food order bag (${totals.totalItemCount} items)`}
            className={`relative inline-flex h-12 w-12 items-center justify-center rounded-full border transition active:scale-95 ${
              totals.totalItemCount > 0
                ? 'border-gold bg-bg text-goldtext'
                : 'border-line bg-card text-ink hover:border-gold'
            }`}
          >
            <ShoppingBag className="h-5 w-5" />
            {totals.totalItemCount > 0 && (
              <span className="absolute right-0.5 top-0.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-gold px-1 text-[10px] font-bold text-ink tabular-nums">
                {totals.totalItemCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={toggleMobile}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className={`inline-flex h-12 w-12 items-center justify-center rounded-full border transition active:scale-95 ${
              mobileOpen
                ? 'border-gold bg-bg text-goldtext'
                : 'border-line bg-card text-ink hover:border-gold hover:text-goldtext'
            }`}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden max-h-[calc(100dvh-4.5rem)] overflow-y-auto border-t border-line bg-card safe-bottom">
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
                  `flex min-h-[48px] items-center justify-between rounded-xl px-4 py-3 text-sm font-medium transition ${
                    isActive
                      ? 'border border-gold bg-bg text-goldtext font-semibold'
                      : 'border border-transparent text-ink hover:bg-bg hover:text-goldtext'
                  }`
                }
              >
                <span className="inline-flex items-center gap-2.5">
                  <span>{item.label}</span>
                  {item.badge && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-line bg-bg px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-goldtext">
                      <span className="h-1.5 w-1.5 rounded-full bg-gold" />
                      Fresh Menu
                    </span>
                  )}
                </span>
                <ChevronRight className="h-4 w-4 text-muted" />
              </NavLink>
            ))}

            <NavLink
              to="/track"
              onClick={closeMobile}
              className={({ isActive }) =>
                `flex min-h-[48px] items-center justify-between rounded-xl px-4 py-3 text-sm font-medium transition ${
                  isActive
                    ? 'border border-gold bg-bg text-goldtext font-semibold'
                    : 'border border-transparent text-muted hover:bg-bg hover:text-ink'
                }`
              }
            >
              <span className="inline-flex items-center gap-2">
                <Search className="h-4 w-4 text-goldtext" />
                <span>Track Booking or Food Order</span>
              </span>
              <ChevronRight className="h-4 w-4 text-muted" />
            </NavLink>

            <div className="mt-3 grid grid-cols-2 gap-2.5 border-t border-line pt-4">
              <Link
                to="/order"
                onClick={closeMobile}
                className="btn-gold inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-full py-3 text-xs"
              >
                <UtensilsCrossed className="h-3.5 w-3.5" />
                <span>Order Food</span>
              </Link>
              <Link
                to="/booking"
                onClick={closeMobile}
                className="btn-outline-gold inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-full py-3 text-xs font-semibold"
              >
                <CalendarCheck2 className="h-3.5 w-3.5" />
                <span>Book Event</span>
              </Link>
              <a
                href={getWhatsAppUrl()}
                target="_blank"
                rel="noreferrer"
                onClick={closeMobile}
                className="col-span-2 inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-full border border-line bg-bg py-3 text-xs font-semibold text-ink hover:border-gold hover:text-goldtext transition"
              >
                <MessageCircle className="h-4 w-4 text-goldtext" />
                <span>WhatsApp Concierge</span>
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
