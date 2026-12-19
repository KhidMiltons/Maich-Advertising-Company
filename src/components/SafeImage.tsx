import { useId, useState } from 'react';
import { Monitor } from 'lucide-react';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  fallbackSubtitle?: string;
  fallbackDimensions?: string;
}

/**
 * Resilient media display with architectural LED blueprint fallback when no photo is provided or loading fails.
 */
export function SafeImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackTitle = 'LED Display Spec',
  fallbackSubtitle = 'Architectural preview',
  fallbackDimensions,
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);
  const patternId = `led-grid-${useId().replace(/:/g, '')}`;

  if (!src || failed) {
    return (
      <div
        className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[#0E1522] p-6 text-center text-slate-200"
        role="img"
        aria-label={alt}
      >
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full opacity-20"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <defs>
            <pattern id={patternId} width="24" height="24" patternUnits="userSpaceOnUse">
              <path
                d="M 24 0 L 0 0 0 24"
                fill="none"
                stroke="#38BDF8"
                strokeWidth="0.6"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#${patternId})`} />
        </svg>
        <div className="relative z-10 flex flex-col items-center gap-2.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-sky-400/30 bg-sky-500/10 text-sky-300">
            <Monitor className="h-5 w-5" aria-hidden="true" />
          </div>
          <p className="font-display text-base font-semibold tracking-tight text-white">
            {fallbackTitle}
          </p>
          <p className="text-xs text-slate-400">{fallbackSubtitle}</p>
          {fallbackDimensions && (
            <p className="mt-1 font-mono text-xs text-amber-300 tabular-nums">
              {fallbackDimensions}
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
