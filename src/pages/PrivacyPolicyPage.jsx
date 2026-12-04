import { Link } from 'react-router-dom';
import { SITE_CONFIG } from '../config/config';
import SectionHeading from '../components/SectionHeading';

export default function PrivacyPolicyPage() {
  const { brand } = SITE_CONFIG;

  return (
    <div className="min-h-screen bg-[#0A0A0A] pt-24 pb-16 text-white">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          as="h1"
          eyebrow="Legal & Data Protection"
          title="Privacy"
          highlight="Policy"
          subtitle={`Compliant with the Kenya Data Protection Act, 2019 — effective for ${brand.fullName}.`}
        />

        <div className="mt-8 rounded-2xl border border-white/10 bg-[#141210] p-6 sm:p-8 space-y-6 text-sm text-white/75 leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-[#F3DA82]">1. Who We Are</h2>
            <p>
              {brand.fullName}, led by {brand.founderName} ({brand.founderTitle}) in{' '}
              {brand.location}, acts as the Data Controller for personal data collected through this
              website when you request a catering quotation, confirm a booking, submit a payment, or
              contact our hospitality desk.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-[#F3DA82]">2. Personal Data We Collect</h2>
            <ul className="list-disc pl-5 space-y-1">
              <li>Identity &amp; contact details: full name, organization, phone / WhatsApp number, and email address.</li>
              <li>Event details: event date, service time, venue location, estimated guest count, occasion, dietary/allergen requirements, and menu notes.</li>
              <li>Payment verification records: M-Pesa phone number or confirmation code, PayPal order ID, bank transfer reference, and uploaded payment slips (stored privately).</li>
            </ul>
            <p className="text-xs text-white/60">
              We do not store your M-Pesa PIN, debit/credit card number, or PayPal password on our
              servers. Payments are processed via Safaricom Daraja, PayPal, or your bank.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-[#F3DA82]">3. How We Use Your Data</h2>
            <p>
              We process your personal data strictly to prepare accurate KES quotations, reserve
              culinary teams and event dates, verify deposits and balances, issue official receipts,
              accommodate dietary and allergen safety, and comply with Kenyan tax and accounting
              obligations. We never sell or rent client data to third parties.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-[#F3DA82]">4. Storage, Security &amp; Retention</h2>
            <p>
              Booking records and uploaded payment proofs are stored in access-controlled cloud
              databases with HTTPS encryption in transit and restricted administrative access.
              Financial and booking records are retained for up to 7 years as required under Kenyan
              tax legislation; general contact inquiries are retained for up to 24 months.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-[#F3DA82]">5. Your Rights (KDPA 2019)</h2>
            <p>
              Under the Kenya Data Protection Act, 2019, you have the right to request access to,
              correction of, or deletion of your personal data, or to withdraw consent where
              applicable. To exercise these rights, email{' '}
              <a href={`mailto:${brand.email}`} className="text-[#F3DA82] hover:underline">
                {brand.email}
              </a>{' '}
              or call{' '}
              <a
                href={`tel:${brand.phoneDisplay.replace(/\s+/g, '')}`}
                className="text-[#F3DA82] hover:underline"
              >
                {brand.phoneDisplay}
              </a>
              .
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-[#F3DA82]">6. Essential Storage &amp; Cookies</h2>
            <p>
              This website uses strictly necessary browser storage (<code>sessionStorage</code> for
              your active event booking wizard draft and <code>localStorage</code> for your
              restaurant food shopping bag and cached live menu snapshot), plus an HTTP-only
              session cookie strictly for authenticated staff inside the private Admin Studio.
              Optional privacy-respecting analytics (such as Google Analytics) only activate if
              enabled and explicitly accepted via our cookie consent notice.
            </p>
          </section>

          <div className="border-t border-white/10 pt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-white/55">
            <span>Last updated: December 2026</span>
            <Link to="/terms" className="text-[#D4AF37] hover:underline">
              Read Booking Terms &amp; Conditions &rarr;
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

