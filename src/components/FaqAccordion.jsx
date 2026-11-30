import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { SITE_CONFIG } from '../config/config';
import SectionHeading from './SectionHeading';
import Reveal from './Reveal';

export default function FaqAccordion({ compact = false }) {
  const [openIdx, setOpenIdx] = useState(0);
  const [showAllMobile, setShowAllMobile] = useState(false);
  const items = SITE_CONFIG.faqs;

  return (
    <section
      className={`${compact ? 'py-10 sm:py-16' : 'py-12 sm:py-20 lg:py-24'} bg-[#0D0B0A] relative`}
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="Good To Know"
            title="Frequently Asked"
            highlight="Questions"
            subtitle="Deposit terms, cancellation policy, Nairobi & destination coverage, and bespoke dietary menus."
          />
        </Reveal>

        <div className="mt-7 sm:mt-12 space-y-2.5 sm:space-y-3">
          {items.map((item, idx) => {
            const isOpen = openIdx === idx;
            const hideOnMobile = !showAllMobile && idx >= 3;
            return (
              <div
                key={item.question}
                className={hideOnMobile ? 'hidden sm:block' : 'block'}
              >
                <div
                  className={`rounded-2xl border transition-colors ${
                    isOpen
                      ? 'border-[#D4AF37]/50 bg-[#161412]'
                      : 'border-white/10 bg-[#12100E] hover:border-[#D4AF37]/30'
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                    className="flex w-full items-center justify-between gap-3 px-4 py-3.5 sm:px-6 sm:py-5 text-left"
                  >
                    <span className="text-sm sm:text-lg font-medium text-white leading-snug">
                      {item.question}
                    </span>
                    <span
                      className={`flex h-7 w-7 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-full border transition-transform duration-300 ${
                        isOpen
                          ? 'rotate-180 border-[#D4AF37] bg-[#D4AF37]/15 text-[#F3DA82]'
                          : 'border-white/15 text-white/60'
                      }`}
                    >
                      <ChevronDown className="h-4 w-4" />
                    </span>
                  </button>

                  <div
                    className={`grid transition-all duration-300 ease-out ${
                      isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="px-4 pb-4 sm:px-6 sm:pb-6 text-xs sm:text-base leading-relaxed text-white/70">
                        {item.answer}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Mobile-only expand toggle so Home stays compact */}
        {items.length > 3 && (
          <div className="mt-4 text-center sm:hidden">
            <button
              type="button"
              onClick={() => setShowAllMobile((v) => !v)}
              className="btn-outline-gold inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-medium"
            >
              <span>
                {showAllMobile ? 'Show Fewer Questions' : `View All ${items.length} Questions`}
              </span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${showAllMobile ? 'rotate-180' : ''}`}
              />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
