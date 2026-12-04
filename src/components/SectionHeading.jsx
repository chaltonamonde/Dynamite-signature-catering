export default function SectionHeading({
  eyebrow,
  title,
  highlight,
  subtitle,
  align = 'center',
  dark = false,
  as = 'h2',
}) {
  const isCentered = align === 'center';
  const HeadingTag = as === 'h1' ? 'h1' : 'h2';

  return (
    <div className={`${isCentered ? 'mx-auto text-center max-w-3xl' : 'text-left max-w-2xl'}`}>
      {eyebrow && (
        <div
          className={`inline-flex items-center gap-2 sm:gap-2.5 text-[10px] sm:text-[11px] font-semibold tracking-[0.16em] sm:tracking-[0.22em] uppercase ${
            dark ? 'text-gold' : 'text-goldtext'
          } ${isCentered ? 'justify-center' : ''}`}
        >
          <span className={`h-px w-5 sm:w-7 shrink-0 ${dark ? 'bg-gold/50' : 'bg-line'}`} />
          <span>{eyebrow}</span>
          <span className={`h-px w-5 sm:w-7 shrink-0 ${dark ? 'bg-gold/50' : 'bg-line'}`} />
        </div>
      )}

      <HeadingTag
        className={`mt-2.5 text-[26px] sm:text-3xl lg:text-[38px] xl:text-[42px] font-semibold leading-[1.15] tracking-tight ${
          dark ? 'text-card' : 'text-ink'
        }`}
      >
        {title}{' '}
        {highlight && (
          <span className={`italic ${dark ? 'text-gold' : 'text-goldtext'}`}>
            {highlight}
          </span>
        )}
      </HeadingTag>

      {subtitle && (
        <p
          className={`mt-2.5 text-sm sm:text-base leading-relaxed ${
            dark ? 'text-bg/80' : 'text-muted'
          }`}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}
