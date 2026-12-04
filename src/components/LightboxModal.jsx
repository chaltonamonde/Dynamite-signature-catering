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
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/85 backdrop-blur-sm p-3 sm:p-8"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[92dvh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-line bg-card text-ink"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex shrink-0 items-center justify-between border-b border-line px-4 py-3 sm:px-5 sm:py-3.5">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <span className="rounded-full border border-line bg-bg px-3 py-1 text-[11px] sm:text-xs font-semibold text-goldtext">
              {item.category}
            </span>
            <span className="text-xs text-muted">
              {currentIndex + 1} / {items.length}
            </span>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close lightbox"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-bg text-ink transition hover:border-gold hover:text-goldtext"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Image Stage with Finger-Swipe Support */}
        <div
          className="relative flex min-h-0 flex-1 items-center justify-center bg-ink select-none"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <SafeImage
            src={item.image}
            alt={item.title}
            loading="eager"
            className="max-h-[55dvh] sm:max-h-[68dvh] w-full object-contain"
          />

          {items.length > 1 && (
            <>
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous image"
                className="hidden sm:flex absolute left-5 h-12 w-12 items-center justify-center rounded-full border border-gold bg-ink/85 text-card transition hover:bg-gold hover:text-ink"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next image"
                className="hidden sm:flex absolute right-5 h-12 w-12 items-center justify-center rounded-full border border-gold bg-ink/85 text-card transition hover:bg-gold hover:text-ink"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}
        </div>

        {/* Caption */}
        <div className="shrink-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-t border-line px-4 py-3.5 sm:px-6 sm:py-4 bg-card">
          <div>
            <h3 className="text-base sm:text-xl font-semibold text-ink leading-snug">
              {item.title}
            </h3>
            <p className="mt-0.5 text-xs sm:text-sm text-muted line-clamp-2">
              {item.description}
            </p>
          </div>
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-goldtext shrink-0">
            <MapPin className="h-3.5 w-3.5 text-goldtext" />
            <span>{item.location}</span>
          </div>
        </div>

        {/* Mobile bottom navigation bar */}
        {items.length > 1 && (
          <div className="flex sm:hidden shrink-0 items-center justify-between border-t border-line bg-bg px-4 py-2.5 safe-bottom">
            <button
              type="button"
              onClick={goPrev}
              className="btn-outline-gold min-h-[44px] inline-flex items-center gap-1 rounded-full px-4 py-1.5 text-xs font-medium"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Prev</span>
            </button>
            <span className="text-[11px] uppercase tracking-widest text-muted">
              Swipe photo
            </span>
            <button
              type="button"
              onClick={goNext}
              className="btn-outline-gold min-h-[44px] inline-flex items-center gap-1 rounded-full px-4 py-1.5 text-xs font-medium"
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
