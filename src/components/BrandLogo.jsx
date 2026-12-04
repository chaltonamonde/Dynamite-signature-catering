export default function BrandLogo({
  compact = false,
  showSubtitleOnMobile = true,
  size = 'md',
  variant = 'light',
  className = '',
}) {
  const emblemSize =
    size === 'lg'
      ? 'h-12 w-12 sm:h-14 sm:w-14'
      : 'h-10 w-10 sm:h-11 sm:w-11';

  const isDark = variant === 'dark';

  return (
    <div className={`inline-flex items-center gap-2.5 sm:gap-3 select-none min-w-0 max-w-full ${className}`}>
      {/* Official Dynamite Signature Catering Crest Logo on a dark circle */}
      <div
        className={`relative flex ${emblemSize} shrink-0 items-center justify-center overflow-hidden rounded-full border border-gold/60 bg-ink`}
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
          className={`truncate text-[13px] sm:text-[15px] xl:text-base font-semibold tracking-[0.08em] sm:tracking-[0.14em] ${
            isDark ? 'text-gold' : 'text-ink'
          }`}
          style={{ fontFamily: 'var(--font-display)' }}
        >
          DYNAMITE SIGNATURE
        </span>
        {!compact && (
          <span
            className={`mt-1 truncate text-[9px] sm:text-[10px] tracking-[0.12em] sm:tracking-[0.18em] uppercase ${
              isDark ? 'text-bg/75' : 'text-muted'
            } ${showSubtitleOnMobile ? 'block' : 'hidden sm:block'}`}
          >
            <span className="sm:hidden">Catering &amp; Kitchen</span>
            <span className="hidden sm:inline">Catering &amp; Culinary Experiences</span>
          </span>
        )}
      </div>
    </div>
  );
}
