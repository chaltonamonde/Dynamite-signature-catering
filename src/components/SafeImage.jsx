import { useState } from 'react';

const FALLBACK_SVG_URI = `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600"><rect width="800" height="600" fill="#FBF7F0"/><circle cx="400" cy="275" r="56" fill="none" stroke="#E6DCC8" stroke-width="2"/><text x="400" y="385" text-anchor="middle" fill="#7A5B12" font-family="Georgia,serif" font-size="20" letter-spacing="4">DYNAMITE SIGNATURE</text></svg>'
)}`;

function getLocalWebpSource(src) {
  if (typeof src !== 'string') return '';
  if (!src.startsWith('/images/') || !src.endsWith('.jpg') || src.endsWith('/og-cover.jpg')) {
    return '';
  }
  return `${src.slice(0, -4)}.webp`;
}

/**
 * Resilient image component with automatic modern WebP delivery (<picture>),
 * async decoding, and a luxury crest fallback.
 */
export default function SafeImage({
  src,
  alt,
  className = '',
  loading = 'lazy',
  decoding = 'async',
  ...rest
}) {
  const [failedSrc, setFailedSrc] = useState('');
  const isFallback = failedSrc === src;
  const resolvedSrc = isFallback ? FALLBACK_SVG_URI : src;
  const webpSrc = isFallback ? '' : getLocalWebpSource(src);

  const imgEl = (
    <img
      src={resolvedSrc}
      alt={alt}
      loading={loading}
      decoding={decoding}
      className={className}
      onError={() => {
        if (failedSrc !== src) setFailedSrc(src);
      }}
      {...rest}
    />
  );

  if (!webpSrc) {
    return imgEl;
  }

  return (
    <picture className="contents">
      <source srcSet={webpSrc} type="image/webp" />
      {imgEl}
    </picture>
  );
}
