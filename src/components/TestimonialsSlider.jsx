import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Quote, Star } from 'lucide-react';
import { SITE_CONFIG } from '../config/config';
import SectionHeading from './SectionHeading';
import Reveal from './Reveal';

export default function TestimonialsSlider() {
  const items = SITE_CONFIG.testimonials;
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setActive((prev) => (prev + 1) % items.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [paused, items.length]);

  const current = items[active];
  const prevSlide = () => setActive((prev) => (prev - 1 + items.length) % items.length);
  const nextSlide = () => setActive((prev) => (prev + 1) % items.length);

  return (
    <section
      className="relative overflow-hidden py-12 sm:py-20 lg:py-24 bg-[#0A0A0A]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Subtle warm radial glow */}
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 h-[360px] w-[680px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-20 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(212,175,55,0.35) 0%, rgba(200,16,46,0.14) 55%, transparent 80%)',
        }}
      />

      <div className="relative mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="Client Voices"
            title="Cherished Across"
            highlight="Nairobi & Beyond"
            subtitle="Words from brides, corporate leaders, private hosts, and hospitality directors who trusted our flame."
          />
        </Reveal>

        <Reveal delay={100}>
          <div className="mt-8 sm:mt-14 relative rounded-2xl sm:rounded-3xl border border-[#D4AF37]/30 bg-gradient-to-b from-[#181512] to-[#110F0D] p-5 sm:p-12 lg:p-14 shadow-[0_24px_70px_rgba(0,0,0,0.65)]">
            <div className="flex items-center justify-between mb-4 sm:mb-6">
              <div className="flex items-center gap-1 text-[#D4AF37]">
                {Array.from({ length: current.rating }).map((_, i) => (
                  <Star key={i} className="h-3.5 w-3.5 sm:h-4 sm:w-4 fill-[#D4AF37]" />
                ))}
              </div>
              <Quote className="h-7 w-7 sm:h-11 sm:w-11 text-[#D4AF37]/30" />
            </div>

            <blockquote
              key={current.id}
              className="text-base sm:text-2xl lg:text-[27px] leading-relaxed text-white/95 font-normal italic"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              &ldquo;{current.quote}&rdquo;
            </blockquote>

            <div className="mt-5 sm:mt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-white/10 pt-4 sm:pt-6">
              <div>
                <p className="text-sm sm:text-base font-semibold text-[#F3DA82]">{current.name}</p>
                <p className="text-xs sm:text-sm text-white/60">{current.role}</p>
              </div>

              {/* Controls + Dots cleanly aligned on one row on phones */}
              <div className="flex items-center justify-between sm:justify-end gap-4">
                <div className="flex items-center gap-1.5 sm:hidden">
                  {items.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActive(idx)}
                      aria-label={`View testimonial ${idx + 1}`}
                      className={`h-1.5 rounded-full transition-all duration-300 ${
                        idx === active
                          ? 'w-6 bg-gradient-to-r from-[#D4AF37] to-[#C8102E]'
                          : 'w-1.5 bg-white/25'
                      }`}
                    />
                  ))}
                </div>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={prevSlide}
                    aria-label="Previous testimonial"
                    className="flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-full border border-[#D4AF37]/35 bg-[#0A0A0A] text-[#F3DA82] transition hover:border-[#D4AF37] hover:bg-[#D4AF37]/15"
                  >
                    <ChevronLeft className="h-4 w-4 sm:h-5 sm:w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={nextSlide}
                    aria-label="Next testimonial"
                    className="flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-full border border-[#D4AF37]/35 bg-[#0A0A0A] text-[#F3DA82] transition hover:border-[#D4AF37] hover:bg-[#D4AF37]/15"
                  >
                    <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Desktop slide dots */}
            <div className="hidden sm:flex mt-6 items-center justify-center gap-2">
              {items.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActive(idx)}
                  aria-label={`View testimonial ${idx + 1}`}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    idx === active
                      ? 'w-8 bg-gradient-to-r from-[#D4AF37] to-[#C8102E]'
                      : 'w-2 bg-white/25 hover:bg-white/45'
                  }`}
                />
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
