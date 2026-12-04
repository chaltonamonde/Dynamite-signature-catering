import { Link } from 'react-router-dom';
import { SITE_CONFIG } from '../config/config';
import SectionHeading from '../components/SectionHeading';

export default function TermsPage() {
  const { brand } = SITE_CONFIG;

  return (
    <div className="min-h-screen bg-bg py-12 sm:py-16 text-ink">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          as="h1"
          eyebrow="Hospitality Agreement"
          title="Terms &"
          highlight="Conditions"
          subtitle={`Booking, deposit, cancellation, and event service terms for ${brand.fullName}.`}
        />

        <div className="mt-8 rounded-2xl border border-line bg-card p-6 sm:p-8 space-y-6 text-sm text-muted leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-ink">1. Quotations &amp; Pricing</h2>
            <p>
              Online calculator totals represent starting estimates in Kenyan Shillings (KES) based
              on selected services, optional enhancements, and guest count. Final bespoke menus,
              destination transport outside central Nairobi, or custom equipment rentals will be
              confirmed in writing with {brand.founderName}&rsquo;s events desk.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-ink">2. Deposits &amp; Balance Settlement</h2>
            <ul className="list-disc pl-5 space-y-1">
              <li>Event dates and culinary brigades are confirmed upon receipt of either a <strong className="text-ink">50% deposit</strong> or <strong className="text-ink">100% full payment</strong>.</li>
              <li>For 50% deposit bookings, the remaining <strong className="text-ink">50% balance is due no later than 3 days prior to the event date</strong>.</li>
              <li>M-Pesa Buy Goods Till codes and Bank EFT/RTGS proof uploads remain <em>Pending Verification</em> until reconciled by our accounts desk.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-ink">3. Cancellation &amp; Rescheduling Policy</h2>
            <ul className="list-disc pl-5 space-y-1">
              <li><strong className="text-ink">More than 14 days prior:</strong> 75% refund of deposit paid, or one complimentary date transfer within 6 months (subject to availability).</li>
              <li><strong className="text-ink">7 to 14 days prior:</strong> 50% credit applicable toward a rescheduled event within 6 months.</li>
              <li><strong className="text-ink">Less than 7 days prior:</strong> Non-refundable, as fresh produce sourcing and kitchen brigade allocations are already committed.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-ink">4. Guest Count Adjustments &amp; Dietary Safety</h2>
            <p>
              Final guest counts and severe allergy/dietary requirements (Halal, nut-free,
              gluten-free, vegan) must be confirmed at least 72 hours before service. While we
              strictly segregate utensils and prep areas for allergen requests, all dishes are
              prepared in a commercial kitchen that handles nuts, dairy, gluten, and seafood.
            </p>
          </section>

          <section className="space-y-2">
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
  );
}
