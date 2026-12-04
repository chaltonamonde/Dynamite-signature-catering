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
  const [activeCourseKey, setActiveCourseKey] = useState('starters');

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
    <section className="border-t border-line bg-bg py-6 sm:py-16 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="Curated Tasting Inspiration"
            title="Explore Our"
            highlight="Sample Menus"
            subtitle="Preview Chef Daniel’s signature four-course spreads. Every menu is 100% customizable for Halal, vegan, or themed celebrations."
          />
        </Reveal>

        <div className="mt-5 sm:mt-7 flex overflow-x-auto no-scrollbar -mx-4 px-4 gap-2 sm:mx-0 sm:px-0 sm:flex-wrap sm:justify-center">
          {menus.map((menu) => (
            <button
              key={menu.id}
              type="button"
              onClick={() => setActiveId(menu.id)}
              className={`shrink-0 min-h-[44px] rounded-full px-4 py-2 text-xs sm:text-sm font-medium transition ${
                activeMenu.id === menu.id
                  ? 'bg-gold text-ink font-semibold'
                  : 'border border-line bg-card text-muted hover:border-gold hover:text-ink'
              }`}
            >
              {menu.tabLabel}
            </button>
          ))}
        </div>

        <div className="mt-4 sm:mt-6 rounded-2xl border border-line bg-card p-3.5 sm:p-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4 border-b border-line pb-4 sm:pb-5">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-goldtext">
                  <ChefHat className="h-3.5 w-3.5" />
                  Chef Daniel’s Selection
                </span>
                {activeMenu.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-line bg-bg px-2.5 py-0.5 text-[10px] text-muted"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <h3 className="mt-2 text-xl sm:text-2xl font-semibold text-ink">
                {activeMenu.title}
              </h3>
            </div>

            <div className="flex items-center justify-between md:justify-end gap-4 shrink-0">
              <div className="md:text-right">
                <p className="text-[10px] uppercase tracking-wider text-muted">Starting From</p>
                <p className="text-lg sm:text-xl font-bold text-goldtext">
                  {formatKES(activeMenu.startingPerGuest)}{' '}
                  <span className="text-xs font-normal text-muted">/ guest</span>
                </p>
              </div>
              <button
                type="button"
                onClick={handleBookMenu}
                className="btn-gold inline-flex min-h-[48px] items-center gap-1.5 rounded-full px-5 py-2.5 text-xs sm:text-sm"
              >
                <UtensilsCrossed className="h-3.5 w-3.5" />
                <span>Build With This Menu</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Mobile Course Tabs (1 course visible at a time on phones) */}
          <div className="mt-4 flex overflow-x-auto no-scrollbar gap-1.5 md:hidden">
            {COURSE_LABELS.map((course) => {
              const active = activeCourseKey === course.key;
              return (
                <button
                  key={course.key}
                  type="button"
                  onClick={() => setActiveCourseKey(course.key)}
                  className={`shrink-0 min-h-[40px] rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    active
                      ? 'bg-ink text-card'
                      : 'border border-line bg-bg text-muted'
                  }`}
                >
                  {course.title.split(' ')[0]}
                </button>
              );
            })}
          </div>

          <div className="mt-3 md:mt-6 grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 lg:gap-5">
            {COURSE_LABELS.map((course) => (
              <div
                key={course.key}
                className={`rounded-xl border border-line bg-bg p-3.5 sm:p-5 ${
                  activeCourseKey === course.key ? 'block' : 'hidden md:block'
                }`}
              >
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-goldtext">
                  <Sparkles className="h-3.5 w-3.5 text-goldtext" />
                  <span>{course.title}</span>
                </p>
                <ul className="mt-3 space-y-2">
                  {(activeMenu.courses[course.key] || []).map((dish) => (
                    <li
                      key={dish}
                      className="flex items-start gap-2.5 text-xs sm:text-[13px] text-ink leading-snug"
                    >
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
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
