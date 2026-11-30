import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { SITE_CONFIG } from '../config/config';
import SectionHeading from './SectionHeading';
import Reveal from './Reveal';

export default function FaqAccordion({ compact = false }) {
  const [openIdx, setOpenIdx] = useState(0);
  const items = SITE_CONFIG.faqs;

  return (
    <section className={`${compact ? 'py-16' : 'py-24'} bg-[#0D0B0A] relative`}>
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="Good To Know"
            title="Frequently Asked"
            highlight="Questions"
            subtitle="Everything you need to know about our deposit terms, cancellation policy, Nairobi & destination coverage, and bespoke dietary menus."
          />
        </Reveal>

        <div className="mt-12 space-y-3">
          {items.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <Reveal key={item.question} delay={idx * 45}>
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
                    className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                  >
                    <span className="text-base sm:text-lg font-medium text-white">
                      {item.question}
                    </span>
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-transform duration-300 ${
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
                      <p className="px-6 pb-6 text-sm sm:text-base leading-relaxed text-white/70">
                        {item.answer}
                      </p>
                    </div>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

