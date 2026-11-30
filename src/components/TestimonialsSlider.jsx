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
      className="relative overflow-hidden py-24 bg-[#0A0A0A]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Subtle warm radial glow */}
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[720px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-20 blur-3xl"
        style={{
          background: 'radial-gradient(circle, rgba(212,175,55,0.35) 0%, rgba(200,16,46,0.14) 55%, transparent 80%)',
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

        <Reveal delay={120}>
          <div className="mt-14 relative rounded-3xl border border-[#D4AF37]/30 bg-gradient-to-b from-[#181512] to-[#110F0D] p-8 sm:p-12 lg:p-14 shadow-[0_24px_70px_rgba(0,0,0,0.65)]">
            <Quote className="h-12 w-12 text-[#D4AF37]/30 mb-6" />

            <div className="flex items-center gap-1 text-[#D4AF37] mb-5">
              {Array.from({ length: current.rating }).map((_, i) => (
                <Star key={i} className="h-4 w-4 fill-[#D4AF37]" />
              ))}
            </div>

            <blockquote
              key={current.id}
              className="text-xl sm:text-2xl lg:text-[27px] leading-relaxed text-white/95 font-normal italic"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              &ldquo;{current.quote}&rdquo;
            </blockquote>

            <div className="mt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6 border-t border-white/10 pt-6">
              <div>
                <p className="text-base font-semibold text-[#F3DA82]">{current.name}</p>
                <p className="text-sm text-white/60">{current.role}</p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={prevSlide}
                  aria-label="Previous testimonial"
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-[#D4AF37]/35 bg-[#0A0A0A] text-[#F3DA82] transition hover:border-[#D4AF37] hover:bg-[#D4AF37]/15"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={nextSlide}
                  aria-label="Next testimonial"
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-[#D4AF37]/35 bg-[#0A0A0A] text-[#F3DA82] transition hover:border-[#D4AF37] hover:bg-[#D4AF37]/15"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Slide dots */}
            <div className="mt-6 flex items-center justify-center gap-2">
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

