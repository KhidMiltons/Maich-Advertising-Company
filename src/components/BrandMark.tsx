interface BrandMarkProps {
  className?: string;
}

/**
 * Minimal geometric H emblem referencing Hadash Vision's gold structure and blue LED matrix.
 */
export function BrandMark({ className = 'w-6 h-6' }: BrandMarkProps) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect x="3" y="4" width="6" height="20" rx="1" fill="#C99214" />
      <rect x="9" y="11" width="10" height="5.5" rx="0.5" fill="#E5B32E" />
      <rect x="19" y="4" width="6" height="20" rx="1" fill="#0284C7" />
      <rect x="20.5" y="6" width="1.2" height="1.8" fill="#E0F2FE" fillOpacity="0.85" />
      <rect x="22.5" y="6" width="1.2" height="1.8" fill="#E0F2FE" fillOpacity="0.45" />
      <rect x="20.5" y="9.2" width="1.2" height="1.8" fill="#E0F2FE" fillOpacity="0.5" />
      <rect x="22.5" y="9.2" width="1.2" height="1.8" fill="#E0F2FE" fillOpacity="0.9" />
      <rect x="20.5" y="12.4" width="1.2" height="1.8" fill="#E0F2FE" fillOpacity="0.9" />
      <rect x="22.5" y="12.4" width="1.2" height="1.8" fill="#E0F2FE" fillOpacity="0.45" />
      <rect x="20.5" y="15.6" width="1.2" height="1.8" fill="#E0F2FE" fillOpacity="0.55" />
      <rect x="22.5" y="15.6" width="1.2" height="1.8" fill="#E0F2FE" fillOpacity="0.85" />
      <rect x="20.5" y="18.8" width="1.2" height="1.8" fill="#E0F2FE" fillOpacity="0.8" />
      <rect x="22.5" y="18.8" width="1.2" height="1.8" fill="#E0F2FE" fillOpacity="0.4" />
    </svg>
  );
}
