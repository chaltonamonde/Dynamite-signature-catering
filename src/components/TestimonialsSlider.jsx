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
      className="relative py-6 sm:py-16 lg:py-20 bg-card border-y border-line"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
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
          <div className="mt-5 sm:mt-10 relative rounded-2xl border border-line bg-bg p-3.5 sm:p-8 lg:p-10">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-1 text-gold">
                {Array.from({ length: current.rating }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-gold text-gold" />
                ))}
              </div>
              <Quote className="h-7 w-7 sm:h-9 sm:w-9 text-line" />
            </div>

            <blockquote
              key={current.id}
              className="text-base sm:text-xl lg:text-[22px] leading-relaxed text-ink font-normal italic"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              &ldquo;{current.quote}&rdquo;
            </blockquote>

            <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-line pt-5">
              <div>
                <p className="text-sm sm:text-base font-semibold text-goldtext">{current.name}</p>
                <p className="text-xs sm:text-sm text-muted">{current.role}</p>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-4">
                <div className="flex items-center gap-1.5">
                  {items.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActive(idx)}
                      aria-label={`View testimonial ${idx + 1}`}
                      className={`h-2 rounded-full transition-all duration-300 ${
                        idx === active
                          ? 'w-7 bg-gold'
                          : 'w-2 bg-line hover:bg-muted'
                      }`}
                    />
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={prevSlide}
                    aria-label="Previous testimonial"
                    className="flex h-12 w-12 items-center justify-center rounded-full border border-line bg-card text-ink transition hover:border-gold hover:text-goldtext"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={nextSlide}
                    aria-label="Next testimonial"
                    className="flex h-12 w-12 items-center justify-center rounded-full border border-line bg-card text-ink transition hover:border-gold hover:text-goldtext"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
