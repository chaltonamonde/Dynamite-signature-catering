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
      className={`${compact ? 'py-12 sm:py-14' : 'py-14 sm:py-16 lg:py-20'} bg-bg relative`}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="Good To Know"
            title="Frequently Asked"
            highlight="Questions"
            subtitle="Deposit terms, cancellation policy, Nairobi & destination coverage, and bespoke dietary menus."
          />
        </Reveal>

        <div className="mt-8 sm:mt-10 grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4 items-start">
          {items.map((item, idx) => {
            const isOpen = openIdx === idx;
            const hideOnMobile = !showAllMobile && idx >= 3;
            return (
              <div
                key={item.question}
                className={hideOnMobile ? 'hidden sm:block' : 'block'}
              >
                <div
                  className={`rounded-2xl border bg-card transition-colors ${
                    isOpen ? 'border-gold' : 'border-line hover:border-gold/60'
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                    className="flex min-h-[52px] w-full items-center justify-between gap-3 px-4 py-3.5 sm:px-5 sm:py-4 text-left"
                  >
                    <span className="text-sm sm:text-[15px] font-medium text-ink leading-snug">
                      {item.question}
                    </span>
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-transform duration-300 ${
                        isOpen
                          ? 'rotate-180 border-gold bg-bg text-goldtext'
                          : 'border-line text-muted'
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
                      <p className="px-4 pb-4 sm:px-5 sm:pb-4 text-xs sm:text-sm leading-relaxed text-muted">
                        {item.answer}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {items.length > 3 && (
          <div className="mt-5 text-center sm:hidden">
            <button
              type="button"
              onClick={() => setShowAllMobile((v) => !v)}
              className="btn-outline-gold inline-flex min-h-[48px] items-center gap-2 rounded-full px-5 py-2.5 text-xs font-medium"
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
