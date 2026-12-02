export default function BrandLogo({
  compact = false,
  showSubtitleOnMobile = false,
  size = 'md',
  className = '',
}) {
  const emblemSize =
    size === 'lg'
      ? 'h-12 w-12 sm:h-14 sm:w-14'
      : 'h-9 w-9 sm:h-11 sm:w-11';

  return (
    <div className={`inline-flex items-center gap-2.5 sm:gap-3 select-none min-w-0 ${className}`}>
      {/* Official Dynamite Signature Catering Crest Logo */}
      <div
        className={`relative flex ${emblemSize} shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#D4AF37]/55 bg-[#0E0E0E] shadow-[0_0_22px_rgba(212,175,55,0.22)]`}
      >
        <img
          src="/images/logo-icon.png"
          alt="Dynamite Signature Catering logo"
          width={56}
          height={56}
          className="h-full w-full object-cover"
        />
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
