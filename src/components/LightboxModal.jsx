import { useEffect } from 'react';
import { ChevronLeft, ChevronRight, MapPin, X } from 'lucide-react';

export default function LightboxModal({ items, currentIndex, onClose, onNavigate }) {
  const item = currentIndex !== null ? items[currentIndex] : null;

  useEffect(() => {
    if (!item) return;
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
    };
  }, [item, currentIndex, items.length, onClose, onNavigate]);

  if (!item) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 backdrop-blur-md p-4 sm:p-8"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-5xl overflow-hidden rounded-3xl border border-[#D4AF37]/35 bg-[#12100E] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
          <div className="flex items-center gap-3">
            <span className="rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-3 py-1 text-xs font-medium text-[#F3DA82]">
              {item.category}
            </span>
            <span className="text-xs text-white/50">
              {currentIndex + 1} / {items.length}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close lightbox"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-white/80 transition hover:border-[#D4AF37] hover:text-[#F3DA82]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Image Stage */}
        <div className="relative flex items-center justify-center bg-[#070707]">
          <img
            src={item.image}
            alt={item.title}
            className="max-h-[70vh] w-full object-contain"
          />

          {items.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => onNavigate((currentIndex - 1 + items.length) % items.length)}
                aria-label="Previous image"
                className="absolute left-3 sm:left-5 flex h-11 w-11 items-center justify-center rounded-full border border-[#D4AF37]/40 bg-black/70 text-[#F3DA82] backdrop-blur transition hover:bg-[#D4AF37] hover:text-black"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate((currentIndex + 1) % items.length)}
                aria-label="Next image"
                className="absolute right-3 sm:right-5 flex h-11 w-11 items-center justify-center rounded-full border border-[#D4AF37]/40 bg-black/70 text-[#F3DA82] backdrop-blur transition hover:bg-[#D4AF37] hover:text-black"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}
        </div>

        {/* Caption */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-6 py-4 bg-[#12100E]">
          <div>
            <h3 className="text-lg sm:text-xl font-semibold text-white">{item.title}</h3>
            <p className="text-sm text-white/65">{item.description}</p>
          </div>
          <div className="inline-flex items-center gap-1.5 text-xs text-[#D4AF37] shrink-0">
            <MapPin className="h-3.5 w-3.5 text-[#C8102E]" />
            <span>{item.location}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

