import { Link } from 'react-router-dom';
import { ArrowRight, CalendarCheck2, Flame, Home, MessageCircle } from 'lucide-react';
import { getWhatsAppUrl } from '../config/config';

export default function NotFoundPage() {
  return (
    <div className="min-h-[82vh] bg-bg py-20 px-4 text-ink flex items-center justify-center">
      <div className="mx-auto max-w-xl text-center rounded-2xl border border-line bg-card p-7 sm:p-10">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-line bg-bg text-goldtext">
          <Flame className="h-6 w-6" />
        </div>
        <p className="mt-4 text-xs font-semibold uppercase tracking-[0.22em] text-goldtext">
          Error 404 &bull; Page Not Found
        </p>
        <h1 className="mt-2 text-3xl sm:text-4xl font-semibold text-ink">
          This Table Isn&rsquo;t Set Yet
        </h1>
        <p className="mt-3 text-sm text-muted leading-relaxed">
          The page you are looking for may have moved or no longer exists. Explore our catering
          services or reserve your event date directly below.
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

        <div className="mt-6 border-t border-line pt-5 flex flex-wrap items-center justify-center gap-4 text-xs text-muted">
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
  );
}
