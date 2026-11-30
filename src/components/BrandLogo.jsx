export default function BrandLogo({
  compact = false,
  showSubtitleOnMobile = false,
  className = '',
}) {
  return (
    <div className={`inline-flex items-center gap-2.5 sm:gap-3 select-none min-w-0 ${className}`}>
      {/* Custom Gold & Fiery Ember Culinary Flame Crest */}
      <div className="relative flex h-9 w-9 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-xl border border-[#D4AF37]/45 bg-[#12100E] shadow-[0_0_20px_rgba(212,175,55,0.18)]">
        <svg viewBox="0 0 48 48" className="h-5 w-5 sm:h-7 sm:w-7" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="dscGold" x1="8" y1="6" x2="40" y2="42" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F8E6A0" />
              <stop offset="52%" stopColor="#D4AF37" />
              <stop offset="100%" stopColor="#9A7319" />
            </linearGradient>
            <linearGradient id="dscFlame" x1="24" y1="8" x2="24" y2="38" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F8E6A0" />
              <stop offset="58%" stopColor="#D4AF37" />
              <stop offset="100%" stopColor="#C8102E" />
            </linearGradient>
          </defs>
          <path
            d="M24 7C27.5 13 33.5 16.5 33.5 24.5C33.5 30.2 29.4 34.8 24 36C18.6 34.8 14.5 30.2 14.5 24.5C14.5 18.2 19 14.2 21 11.4C21.4 14.2 23 15.6 24 15.6C24 12 24 9.2 24 7Z"
            fill="url(#dscFlame)"
          />
          <path
            d="M24 20.5C25.8 23.1 27.7 25 27.7 28C27.7 30.4 26.2 32.2 24 32.8C21.8 32.2 20.3 30.4 20.3 28C20.3 25.2 22.5 22.8 24 20.5Z"
            fill="#0A0A0A"
          />
          <path d="M12 40H36" stroke="url(#dscGold)" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="24" cy="40" r="1.8" fill="#C8102E" />
        </svg>
      </div>

      <div className="flex flex-col leading-none min-w-0">
        <span
          className="text-[11px] sm:text-base font-semibold tracking-[0.14em] sm:tracking-[0.22em] text-gold-gradient whitespace-nowrap"
          style={{ fontFamily: 'var(--font-crest)' }}
        >
          DYNAMITE SIGNATURE
        </span>
        {!compact && (
          <span
            className={`mt-1 text-[9px] sm:text-[10px] tracking-[0.18em] sm:tracking-[0.24em] text-white/65 uppercase whitespace-nowrap ${
              showSubtitleOnMobile ? 'block' : 'hidden sm:block'
            }`}
          >
            Catering &amp; Culinary Experiences
          </span>
        )}
      </div>
    </div>
  );
}
