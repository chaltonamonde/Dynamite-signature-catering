export default function BrandLogo({
  compact = false,
  showSubtitleOnMobile = true,
  size = 'md',
  className = '',
}) {
  const emblemSize =
    size === 'lg'
      ? 'h-12 w-12 sm:h-14 sm:w-14'
      : 'h-9 w-9 sm:h-11 sm:w-11';

  return (
    <div className={`inline-flex items-center gap-2.5 sm:gap-3 select-none min-w-0 max-w-full ${className}`}>
      {/* Official Dynamite Signature Catering Crest Logo */}
      <div
        className={`relative flex ${emblemSize} shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#D4AF37]/60 bg-[#0E0E0E] shadow-[0_0_20px_rgba(212,175,55,0.24)] ring-1 ring-[#F3DA82]/15`}
      >
        <img
          src="/images/logo-icon.png"
          alt="Dynamite Signature Catering logo"
          width={56}
          height={56}
          className="h-full w-full object-cover scale-[1.03]"
        />
      </div>

      <div className="flex flex-col leading-none min-w-0">
        <span
          className="truncate text-[13px] sm:text-[15px] xl:text-base font-semibold tracking-[0.11em] sm:tracking-[0.19em] text-gold-gradient"
          style={{ fontFamily: 'var(--font-crest)' }}
        >
          DYNAMITE SIGNATURE
        </span>
        {!compact && (
          <span
            className={`mt-1 truncate text-[8.5px] sm:text-[10px] tracking-[0.16em] sm:tracking-[0.23em] text-white/60 uppercase ${
              showSubtitleOnMobile ? 'block' : 'hidden sm:block'
            }`}
          >
            <span className="sm:hidden">Catering &amp; Kitchen</span>
            <span className="hidden sm:inline">Catering &amp; Culinary Experiences</span>
          </span>
        )}
      </div>
    </div>
  );
}
