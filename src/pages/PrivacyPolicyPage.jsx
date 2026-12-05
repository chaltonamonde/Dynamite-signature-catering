import { Link } from 'react-router-dom';
import { Lock, ShieldCheck } from 'lucide-react';
import { SITE_CONFIG } from '../config/config';
import PageHeroBanner from '../components/PageHeroBanner';

export default function PrivacyPolicyPage() {
  const { brand } = SITE_CONFIG;

  return (
    <div className="min-h-screen bg-bg pb-16 text-ink">
      <PageHeroBanner
        compact
        breadcrumbLabel="Privacy Policy"
        eyebrow="Legal & Data Protection"
        title="Privacy"
        highlight="Policy"
        subtitle={`Compliant with the Kenya Data Protection Act, 2019 — effective for ${brand.fullName}.`}
        badges={['KDPA 2019 Compliant', 'Last Updated: Dec 2026', 'Zero Third-Party Sale']}
        aside={
          <div className="rounded-2xl border border-gold/35 bg-card p-5 space-y-2.5 shadow-[0_14px_34px_-18px_rgba(42,33,24,0.16)]">
            <div className="flex items-center justify-between border-b border-line pb-2.5">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-goldtext">
                <Lock className="h-3.5 w-3.5" />
                Client Privacy Assurance
              </span>
              <span className="text-[10px] font-mono font-semibold text-ink">KE-DPA</span>
            </div>
            <p className="text-xs leading-relaxed text-muted">
              We never store M-Pesa PINs, card numbers, or PayPal credentials. Data is encrypted in transit and retained solely for hospitality delivery and tax compliance.
            </p>
          </div>
        }
      />

      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 sm:pt-10 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Sticky Executive Summary */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 rounded-2xl border border-line bg-card p-5 space-y-4 shadow-[0_12px_30px_-20px_rgba(42,33,24,0.12)]">
            <div className="flex items-center gap-2 border-b border-line pb-3">
              <ShieldCheck className="h-4 w-4 text-goldtext" />
              <h2 className="text-base font-semibold text-ink">Quick Document Guide</h2>
            </div>
            <ol className="space-y-2 text-xs text-muted">
              <li><strong className="text-ink">01.</strong> Who We Are (Data Controller)</li>
              <li><strong className="text-ink">02.</strong> Personal Data We Collect</li>
              <li><strong className="text-ink">03.</strong> How We Use Your Data</li>
              <li><strong className="text-ink">04.</strong> Storage, Security &amp; Retention</li>
              <li><strong className="text-ink">05.</strong> Your Rights (KDPA 2019)</li>
              <li><strong className="text-ink">06.</strong> Essential Storage &amp; Cookies</li>
            </ol>
            <div className="border-t border-line pt-3 text-xs text-muted">
              Data requests:{' '}
              <a href={`mailto:${brand.email}`} className="font-semibold text-goldtext hover:underline break-all">
                {brand.email}
              </a>
            </div>
          </aside>

          {/* Right Document Clauses */}
          <div className="lg:col-span-8 rounded-2xl border border-line bg-card p-6 sm:p-8 space-y-6 text-sm text-muted leading-relaxed shadow-[0_14px_34px_-18px_rgba(42,33,24,0.14)]">
            <section className="space-y-2">
              <h2 className="text-lg font-semibold text-ink">1. Who We Are</h2>
              <p>
                {brand.fullName}, led by {brand.founderName} ({brand.founderTitle}) in{' '}
                {brand.location}, acts as the Data Controller for personal data collected through this
                website when you request a catering quotation, confirm a booking, submit a payment, or
                contact our hospitality desk.
              </p>
            </section>

            <section className="space-y-2 border-t border-line/70 pt-5">
              <h2 className="text-lg font-semibold text-ink">2. Personal Data We Collect</h2>
              <ul className="list-disc pl-5 space-y-1">
                <li>Identity &amp; contact details: full name, organization, phone / WhatsApp number, and email address.</li>
                <li>Event details: event date, service time, venue location, estimated guest count, occasion, dietary/allergen requirements, and menu notes.</li>
                <li>Payment verification records: M-Pesa phone number or confirmation code, PayPal order ID, bank transfer reference, and uploaded payment slips (stored privately).</li>
              </ul>
              <p className="text-xs text-muted">
                We do not store your M-Pesa PIN, debit/credit card number, or PayPal password on our
                servers. Payments are processed via Safaricom Daraja, PayPal, or your bank.
              </p>
            </section>

            <section className="space-y-2 border-t border-line/70 pt-5">
              <h2 className="text-lg font-semibold text-ink">3. How We Use Your Data</h2>
              <p>
                We process your personal data strictly to prepare accurate KES quotations, reserve
                culinary teams and event dates, verify deposits and balances, issue official receipts,
                accommodate dietary and allergen safety, and comply with Kenyan tax and accounting
                obligations. We never sell or rent client data to third parties.
              </p>
            </section>

            <section className="space-y-2 border-t border-line/70 pt-5">
              <h2 className="text-lg font-semibold text-ink">4. Storage, Security &amp; Retention</h2>
              <p>
                Booking records and uploaded payment proofs are stored in access-controlled cloud
                databases with HTTPS encryption in transit and restricted administrative access.
                Financial and booking records are retained for up to 7 years as required under Kenyan
                tax legislation; general contact inquiries are retained for up to 24 months.
              </p>
            </section>

            <section className="space-y-2 border-t border-line/70 pt-5">
              <h2 className="text-lg font-semibold text-ink">5. Your Rights (KDPA 2019)</h2>
              <p>
                Under the Kenya Data Protection Act, 2019, you have the right to request access to,
                correction of, or deletion of your personal data, or to withdraw consent where
                applicable. To exercise these rights, email{' '}
                <a href={`mailto:${brand.email}`} className="text-goldtext font-medium hover:underline">
                  {brand.email}
                </a>{' '}
                or call{' '}
                <a
                  href={`tel:${brand.phoneDisplay.replace(/\s+/g, '')}`}
                  className="text-goldtext font-medium hover:underline"
                >
                  {brand.phoneDisplay}
                </a>
                .
              </p>
            </section>

            <section className="space-y-2 border-t border-line/70 pt-5">
              <h2 className="text-lg font-semibold text-ink">6. Essential Storage &amp; Cookies</h2>
              <p>
                This website uses strictly necessary browser storage (<code>sessionStorage</code> for
                your active event booking wizard draft and <code>localStorage</code> for your
                restaurant food shopping bag and cached live menu snapshot), plus an HTTP-only
                session cookie strictly for authenticated staff inside the private Admin Studio.
                Optional privacy-respecting analytics (such as Google Analytics) only activate if
                enabled and explicitly accepted via our cookie consent notice.
              </p>
            </section>

            <div className="border-t border-line pt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-muted">
              <span>Last updated: December 2026</span>
              <Link to="/terms" className="text-goldtext font-semibold hover:underline">
                Read Booking Terms &amp; Conditions &rarr;
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
