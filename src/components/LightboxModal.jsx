import { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, MapPin, X } from 'lucide-react';
import SafeImage from './SafeImage';

export default function LightboxModal({ items, currentIndex, onClose, onNavigate }) {
  const item = currentIndex !== null ? items[currentIndex] : null;
  const touchStartX = useRef(null);
  const closeBtnRef = useRef(null);
  const previousFocusRef = useRef(null);

  useEffect(() => {
    if (!item) return undefined;
    previousFocusRef.current = document.activeElement;
    closeBtnRef.current?.focus();

    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onNavigate((currentIndex + 1) % items.length);
      if (e.key === 'ArrowLeft') onNavigate((currentIndex - 1 + items.length) % items.length);
    };
    window.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
      if (previousFocusRef.current instanceof HTMLElement) {
        previousFocusRef.current.focus();
      }
    };
  }, [item, currentIndex, items.length, onClose, onNavigate]);

  if (!item) return null;

  const goPrev = () => onNavigate((currentIndex - 1 + items.length) % items.length);
  const goNext = () => onNavigate((currentIndex + 1) % items.length);

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches?.[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null || items.length <= 1) return;
    const endX = e.changedTouches?.[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) < 45) return;
    if (delta < 0) goNext();
    else goPrev();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/94 backdrop-blur-md p-3 sm:p-8"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[92dvh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl sm:rounded-3xl border border-[#D4AF37]/35 bg-[#12100E] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex shrink-0 items-center justify-between border-b border-white/10 px-4 py-3 sm:px-5 sm:py-3.5">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <span className="rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-2.5 py-0.5 sm:px-3 sm:py-1 text-[11px] sm:text-xs font-medium text-[#F3DA82]">
              {item.category}
            </span>
            <span className="text-xs text-white/50">
              {currentIndex + 1} / {items.length}
            </span>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close lightbox"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-white/80 transition hover:border-[#D4AF37] hover:text-[#F3DA82]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Image Stage with Finger-Swipe Support */}
        <div
          className="relative flex min-h-0 flex-1 items-center justify-center bg-[#070707] select-none"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <SafeImage
            src={item.image}
            alt={item.title}
            loading="eager"
            className="max-h-[55dvh] sm:max-h-[68dvh] w-full object-contain"
          />

          {/* Desktop overlay prev/next arrows */}
          {items.length > 1 && (
            <>
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous image"
                className="hidden sm:flex absolute left-5 h-11 w-11 items-center justify-center rounded-full border border-[#D4AF37]/40 bg-black/70 text-[#F3DA82] backdrop-blur transition hover:bg-[#D4AF37] hover:text-black"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next image"
                className="hidden sm:flex absolute right-5 h-11 w-11 items-center justify-center rounded-full border border-[#D4AF37]/40 bg-black/70 text-[#F3DA82] backdrop-blur transition hover:bg-[#D4AF37] hover:text-black"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}
        </div>

        {/* Caption */}
        <div className="shrink-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 py-3.5 sm:px-6 sm:py-4 bg-[#12100E]">
          <div>
            <h3 className="text-base sm:text-xl font-semibold text-white leading-snug">
              {item.title}
            </h3>
            <p className="mt-0.5 text-xs sm:text-sm text-white/65 line-clamp-2">
              {item.description}
            </p>
          </div>
          <div className="inline-flex items-center gap-1.5 text-xs text-[#D4AF37] shrink-0">
            <MapPin className="h-3.5 w-3.5 text-[#C8102E]" />
            <span>{item.location}</span>
          </div>
        </div>

        {/* Mobile thumb-friendly bottom navigation bar (never covers image) */}
        {items.length > 1 && (
          <div className="flex sm:hidden shrink-0 items-center justify-between border-t border-white/10 bg-[#0D0B0A] px-4 py-2.5">
            <button
              type="button"
              onClick={goPrev}
              className="inline-flex items-center gap-1 rounded-full border border-[#D4AF37]/35 px-3.5 py-1.5 text-xs font-medium text-[#F3DA82]"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Prev</span>
            </button>
            <span className="text-[11px] uppercase tracking-widest text-white/45">
              Swipe photo
            </span>
            <button
              type="button"
              onClick={goNext}
              className="inline-flex items-center gap-1 rounded-full border border-[#D4AF37]/35 px-3.5 py-1.5 text-xs font-medium text-[#F3DA82]"
            >
              <span>Next</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
