import { Link } from 'react-router-dom';
import { ArrowRight, CalendarCheck2, Flame, Home, MessageCircle } from 'lucide-react';
import { getWhatsAppUrl } from '../config/config';

export default function NotFoundPage() {
  return (
    <div className="relative overflow-hidden min-h-[82vh] bg-bg py-16 sm:py-24 px-4 text-ink flex items-center justify-center">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(212,169,60,0.12),transparent_60%)]"
      />
      <div className="relative z-10 mx-auto w-full max-w-2xl">
        <div
          aria-hidden="true"
          className="pointer-events-none hidden sm:block absolute -inset-2.5 rounded-[22px] border border-gold/30"
        />
        <div className="relative text-center rounded-2xl border border-line bg-card p-7 sm:p-12 shadow-[0_20px_50px_-24px_rgba(42,33,24,0.2)]">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-line bg-[#FAF5EC] text-goldtext">
            <Flame className="h-6 w-6" />
          </div>
          <p className="mt-4 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-goldtext">
            <span className="h-px w-5 bg-gold" />
            <span>Error 404 &bull; Page Not Found</span>
            <span className="h-px w-5 bg-gold" />
          </p>
          <h1 className="mt-2.5 text-3xl sm:text-4xl font-semibold text-ink">
            This Table Isn&rsquo;t Set Yet
          </h1>
          <p className="mt-3 mx-auto max-w-md text-sm text-muted leading-relaxed">
            The page you are looking for may have moved or no longer exists. Explore our catering
            services, order fresh kitchen plates, or reserve your event date directly below.
          </p>

          <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              to="/"
              className="btn-gold w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm"
            >
              <Home className="h-4 w-4" />
              <span>Return Home</span>
            </Link>
            <Link
              to="/booking"
              className="btn-outline-gold w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-medium"
            >
              <CalendarCheck2 className="h-4 w-4 text-goldtext" />
              <span>Book an Event</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-7 border-t border-line pt-5 flex flex-wrap items-center justify-center gap-4 text-xs text-muted">
            <Link to="/menus" className="hover:text-goldtext transition">
              Culinary Menus
            </Link>
            <span>&bull;</span>
            <Link to="/services" className="hover:text-goldtext transition">
              View Services
            </Link>
            <span>&bull;</span>
            <Link to="/gallery" className="hover:text-goldtext transition">
              Signature Gallery
            </Link>
            <span>&bull;</span>
            <a
              href={getWhatsAppUrl()}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-goldtext font-medium hover:underline"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <span>WhatsApp Concierge</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
