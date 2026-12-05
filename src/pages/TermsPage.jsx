import { Link } from 'react-router-dom';
import { CalendarCheck2, FileText } from 'lucide-react';
import { SITE_CONFIG } from '../config/config';
import PageHeroBanner from '../components/PageHeroBanner';

export default function TermsPage() {
  const { brand } = SITE_CONFIG;

  return (
    <div className="min-h-screen bg-bg pb-16 text-ink">
      <PageHeroBanner
        compact
        breadcrumbLabel="Terms & Conditions"
        eyebrow="Hospitality Agreement"
        title="Terms &"
        highlight="Conditions"
        subtitle={`Booking, deposit, cancellation, and event service terms for ${brand.fullName}.`}
        badges={['50% Deposit Policy', '72-Hr Dietary Lock', 'Laws of Kenya']}
        aside={
          <div className="rounded-2xl border border-gold/35 bg-card p-5 space-y-2.5 shadow-[0_14px_34px_-18px_rgba(42,33,24,0.16)]">
            <div className="flex items-center justify-between border-b border-line pb-2.5">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-goldtext">
                <CalendarCheck2 className="h-3.5 w-3.5" />
                Clear Deposit Terms
              </span>
              <span className="text-[10px] font-mono font-semibold text-ink">DEC 2026</span>
            </div>
            <p className="text-xs leading-relaxed text-muted">
              Confirm event dates with a 50% deposit or 100% settlement. Balances on split deposits are settled 3 days prior to service.
            </p>
          </div>
        }
      />

      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 sm:pt-10 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Sticky Executive Summary */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 rounded-2xl border border-line bg-card p-5 space-y-4 shadow-[0_12px_30px_-20px_rgba(42,33,24,0.12)]">
            <div className="flex items-center gap-2 border-b border-line pb-3">
              <FileText className="h-4 w-4 text-goldtext" />
              <h2 className="text-base font-semibold text-ink">Agreement Clauses</h2>
            </div>
            <ol className="space-y-2 text-xs text-muted">
              <li><strong className="text-ink">01.</strong> Quotations &amp; Pricing</li>
              <li><strong className="text-ink">02.</strong> Deposits &amp; Balance Settlement</li>
              <li><strong className="text-ink">03.</strong> Cancellation &amp; Rescheduling</li>
              <li><strong className="text-ink">04.</strong> Guest Adjustments &amp; Allergens</li>
              <li><strong className="text-ink">05.</strong> Governing Law</li>
            </ol>
            <div className="border-t border-line pt-3 text-xs text-muted">
              Questions? Contact{' '}
              <a href={`mailto:${brand.email}`} className="font-semibold text-goldtext hover:underline break-all">
                {brand.email}
              </a>
            </div>
          </aside>

          {/* Right Clauses Dossier */}
          <div className="lg:col-span-8 rounded-2xl border border-line bg-card p-6 sm:p-8 space-y-6 text-sm text-muted leading-relaxed shadow-[0_14px_34px_-18px_rgba(42,33,24,0.14)]">
            <section className="space-y-2">
              <h2 className="text-lg font-semibold text-ink">1. Quotations &amp; Pricing</h2>
              <p>
                Online calculator totals represent starting estimates in Kenyan Shillings (KES) based
                on selected services, optional enhancements, and guest count. Final bespoke menus,
                destination transport outside central Nairobi, or custom equipment rentals will be
                confirmed in writing with {brand.founderName}&rsquo;s events desk.
              </p>
            </section>

            <section className="space-y-2 border-t border-line/70 pt-5">
              <h2 className="text-lg font-semibold text-ink">2. Deposits &amp; Balance Settlement</h2>
              <ul className="list-disc pl-5 space-y-1">
                <li>Event dates and culinary brigades are confirmed upon receipt of either a <strong className="text-ink">50% deposit</strong> or <strong className="text-ink">100% full payment</strong>.</li>
                <li>For 50% deposit bookings, the remaining <strong className="text-ink">50% balance is due no later than 3 days prior to the event date</strong>.</li>
                <li>M-Pesa Buy Goods Till codes and Bank EFT/RTGS proof uploads remain <em>Pending Verification</em> until reconciled by our accounts desk.</li>
              </ul>
            </section>

            <section className="space-y-2 border-t border-line/70 pt-5">
              <h2 className="text-lg font-semibold text-ink">3. Cancellation &amp; Rescheduling Policy</h2>
              <ul className="list-disc pl-5 space-y-1">
                <li><strong className="text-ink">More than 14 days prior:</strong> 75% refund of deposit paid, or one complimentary date transfer within 6 months (subject to availability).</li>
                <li><strong className="text-ink">7 to 14 days prior:</strong> 50% credit applicable toward a rescheduled event within 6 months.</li>
                <li><strong className="text-ink">Less than 7 days prior:</strong> Non-refundable, as fresh produce sourcing and kitchen brigade allocations are already committed.</li>
              </ul>
            </section>

            <section className="space-y-2 border-t border-line/70 pt-5">
              <h2 className="text-lg font-semibold text-ink">4. Guest Count Adjustments &amp; Dietary Safety</h2>
              <p>
                Final guest counts and severe allergy/dietary requirements (Halal, nut-free,
                gluten-free, vegan) must be confirmed at least 72 hours before service. While we
                strictly segregate utensils and prep areas for allergen requests, all dishes are
                prepared in a commercial kitchen that handles nuts, dairy, gluten, and seafood.
              </p>
            </section>

            <section className="space-y-2 border-t border-line/70 pt-5">
              <h2 className="text-lg font-semibold text-ink">5. Governing Law</h2>
              <p>
                These terms are governed by the laws of the Republic of Kenya. For questions regarding
                any booking agreement, contact{' '}
                <a href={`mailto:${brand.email}`} className="text-goldtext font-medium hover:underline">
                  {brand.email}
                </a>{' '}
                or {brand.phoneDisplay}.
              </p>
            </section>

            <div className="border-t border-line pt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-muted">
              <span>Last updated: December 2026</span>
              <Link to="/privacy" className="text-goldtext font-semibold hover:underline">
                Read Privacy Policy &rarr;
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
