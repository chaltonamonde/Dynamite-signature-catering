import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, ChefHat, Sparkles, UtensilsCrossed } from 'lucide-react';
import { SITE_CONFIG, formatKES } from '../config/config';
import { useBooking } from '../context/bookingHelpers';
import SectionHeading from './SectionHeading';
import Reveal from './Reveal';

const COURSE_LABELS = [
  { key: 'starters', title: 'Starters & Canapés' },
  { key: 'mains', title: 'Signature Mains' },
  { key: 'sides', title: 'Sides & Accompaniments' },
  { key: 'desserts', title: 'Artisanal Desserts & Beverages' },
];

export default function SampleMenusSection() {
  const navigate = useNavigate();
  const { applyPresetBooking } = useBooking();
  const menus = SITE_CONFIG.sampleMenus || [];
  const [activeId, setActiveId] = useState(menus[0]?.id || '');

  const activeMenu = menus.find((m) => m.id === activeId) || menus[0];
  if (!activeMenu) return null;

  const handleBookMenu = () => {
    applyPresetBooking({
      serviceId: activeMenu.serviceId,
      eventOccasion: activeMenu.occasion,
      specialRequests: `Interested in sample menu: "${activeMenu.title}".`,
    });
    navigate('/booking');
  };

  return (
    <section className="border-t border-[#D4AF37]/20 bg-[#0D0B09] py-12 sm:py-14 lg:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="Curated Tasting Inspiration"
            title="Explore Our"
            highlight="Sample Menus"
            subtitle="Preview Chef Daniel’s signature four-course spreads. Every menu is 100% customizable for Halal, vegan, or themed celebrations."
          />
        </Reveal>

        {/* Scrollable Menu Tabs on Mobile -> Centered Tabs on sm+ */}
        <div className="mt-7 flex overflow-x-auto no-scrollbar -mx-4 px-4 gap-2 sm:mx-0 sm:px-0 sm:flex-wrap sm:justify-center">
          {menus.map((menu) => (
            <button
              key={menu.id}
              type="button"
              onClick={() => setActiveId(menu.id)}
              className={`shrink-0 rounded-full px-4 py-2 text-xs sm:text-sm font-medium transition ${
                activeMenu.id === menu.id
                  ? 'bg-gold-gradient text-[#0A0A0A] font-semibold shadow-[0_0_18px_rgba(212,175,55,0.35)]'
                  : 'border border-white/15 bg-[#141210] text-white/75 hover:border-[#D4AF37]/50 hover:text-[#F3DA82]'
              }`}
            >
              {menu.tabLabel}
            </button>
          ))}
        </div>

        {/* Active Luxury Menu Card */}
        <div className="mt-6 rounded-2xl sm:rounded-3xl border border-[#D4AF37]/35 bg-gradient-to-b from-[#17130F] to-[#110F0D] p-5 sm:p-7 shadow-2xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-5">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D4AF37]">
                  <ChefHat className="h-3.5 w-3.5" />
                  Chef Daniel’s Selection
                </span>
                {activeMenu.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-white/15 bg-[#0A0A0A] px-2.5 py-0.5 text-[10px] text-white/75"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <h3 className="mt-2 text-xl sm:text-2xl font-semibold text-white">
                {activeMenu.title}
              </h3>
            </div>

            <div className="flex items-center justify-between md:justify-end gap-4 shrink-0">
              <div className="md:text-right">
                <p className="text-[10px] uppercase tracking-wider text-white/50">Starting From</p>
                <p className="text-lg sm:text-xl font-bold text-[#F3DA82]">
                  {formatKES(activeMenu.startingPerGuest)}{' '}
                  <span className="text-xs font-normal text-white/60">/ guest</span>
                </p>
              </div>
              <button
                type="button"
                onClick={handleBookMenu}
                className="btn-gold inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs sm:text-sm"
              >
                <UtensilsCrossed className="h-3.5 w-3.5" />
                <span>Build With This Menu</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4 lg:gap-5">
            {COURSE_LABELS.map((course) => (
              <div
                key={course.key}
                className="rounded-2xl border border-white/10 bg-[#0B0A09]/80 p-4"
              >
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#D4AF37]">
                  <Sparkles className="h-3 w-3 text-[#C8102E]" />
                  <span>{course.title}</span>
                </p>
                <ul className="mt-2.5 space-y-2">
                  {(activeMenu.courses[course.key] || []).map((dish) => (
                    <li
                      key={dish}
                      className="flex items-start gap-2 text-xs sm:text-[13px] text-white/80 leading-snug"
                    >
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D4AF37]" />
                      <span>{dish}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

