import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import Reveal from './Reveal';

/**
 * Shared Option-A Editorial Architectural Header for subpages.
 * Aligns flush to max-w-7xl (matching Navbar, HomePage Hero, and Footer)
 * with a crisp cream & hairline gold frame on desktop.
 */
export default function PageHeroBanner({
  eyebrow,
  title,
  highlight,
  subtitle,
  breadcrumbLabel,
  badges = [],
  actions = null,
  aside = null,
  leftColClass = 'lg:col-span-7',
  rightColClass = 'lg:col-span-5',
  compact = false,
}) {
  return (
    <section className="relative overflow-hidden border-b border-line bg-[#FAF5EC]/80">
      {/* Subtle architectural warm light & inset gold frame */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_88%_18%,rgba(212,169,60,0.13),transparent_55%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none hidden lg:block absolute inset-x-4 top-3 bottom-3 rounded-2xl border border-gold/25"
      />

      <div
        className={`relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 ${
          compact ? 'py-6 sm:py-9 lg:py-10' : 'py-6 sm:py-11 lg:py-14'
        }`}
      >
        <div
          className={
            aside
              ? 'grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center'
              : 'max-w-4xl'
          }
        >
          {/* Editorial Left Column */}
          <Reveal className={aside ? `${leftColClass} text-center lg:text-left` : 'text-center lg:text-left'}>
            {breadcrumbLabel && (
              <nav
                aria-label="Breadcrumb"
                className="mb-3 hidden sm:inline-flex items-center gap-1.5 text-[11px] font-medium text-muted"
              >
                <Link to="/" className="hover:text-goldtext transition">
                  Home
                </Link>
                <ChevronRight className="h-3 w-3 text-goldtext/70" aria-hidden="true" />
                <span className="text-ink font-semibold">{breadcrumbLabel}</span>
              </nav>
            )}

            {eyebrow && (
              <div className="flex items-center justify-center lg:justify-start gap-2.5 text-[10px] sm:text-[11px] font-semibold tracking-[0.2em] sm:tracking-[0.24em] text-goldtext uppercase">
                <span className="h-px w-6 sm:w-8 bg-gold shrink-0" />
                <span>{eyebrow}</span>
                <span className="h-px w-6 bg-gold shrink-0 lg:hidden" />
              </div>
            )}

            <h1 className="mt-2.5 sm:mt-3 text-[28px] sm:text-4xl lg:text-[44px] xl:text-[48px] font-semibold leading-[1.08] tracking-tight text-ink">
              {title}{' '}
              {highlight && <span className="text-goldtext italic">{highlight}</span>}
            </h1>

            {subtitle && (
              <p className="mt-3 max-w-2xl mx-auto lg:mx-0 text-sm sm:text-[15px] lg:text-base leading-relaxed text-muted">
                {subtitle}
              </p>
            )}

            {badges.length > 0 && (
              <div className="mt-4 sm:mt-5 flex flex-wrap items-center justify-center lg:justify-start gap-2">
                {badges.map((badge) => (
                  <span
                    key={badge}
                    className="inline-flex items-center gap-1.5 rounded-full border border-line bg-card/90 px-3 py-1 text-[11px] font-medium text-ink"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-gold" aria-hidden="true" />
                    <span>{badge}</span>
                  </span>
                ))}
              </div>
            )}

            {actions && (
              <div className="mt-5 flex flex-wrap items-center justify-center lg:justify-start gap-3">
                {actions}
              </div>
            )}
          </Reveal>

          {/* Architectural Right Companion Card / Slot */}
          {aside && (
            <Reveal delay={90} className={rightColClass}>
              {aside}
            </Reveal>
          )}
        </div>
      </div>
    </section>
  );
}

