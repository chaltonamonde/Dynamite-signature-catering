export default function SectionHeading({
  eyebrow,
  title,
  highlight,
  subtitle,
  align = 'center',
  light = false,
  as = 'h2',
}) {
  const isCentered = align === 'center';
  const HeadingTag = as === 'h1' ? 'h1' : 'h2';

  return (
    <div className={`${isCentered ? 'mx-auto text-center max-w-3xl' : 'text-left max-w-2xl'}`}>
      {eyebrow && (
        <div
          className={`inline-flex items-center gap-2 sm:gap-2.5 text-[10px] sm:text-[11px] font-semibold tracking-[0.16em] sm:tracking-[0.24em] uppercase ${
            light ? 'text-[#7C5A0B]' : 'text-[#D4AF37]'
          } ${isCentered ? 'justify-center' : ''}`}
        >
          <span className="h-px w-4 sm:w-7 shrink-0 bg-gradient-to-r from-transparent to-[#D4AF37]" />
          <span>{eyebrow}</span>
          <span className="h-1.5 w-1.5 shrink-0 rotate-45 bg-[#C8102E]" />
          <span className="h-px w-4 sm:w-7 shrink-0 bg-gradient-to-l from-transparent to-[#D4AF37]" />
        </div>
      )}

      <HeadingTag
        className={`mt-2.5 text-[26px] sm:text-3xl lg:text-[38px] xl:text-[42px] font-semibold leading-[1.15] tracking-tight ${
          light ? 'text-[#0A0A0A]' : 'text-white'
        }`}
      >
        {title}{' '}
        {highlight && <span className="text-gold-gradient italic">{highlight}</span>}
      </HeadingTag>

      {subtitle && (
        <p
          className={`mt-2.5 text-sm sm:text-base leading-relaxed ${
            light ? 'text-neutral-600' : 'text-white/70'
          }`}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}
