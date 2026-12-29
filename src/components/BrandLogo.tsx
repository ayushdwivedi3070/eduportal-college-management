interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZES = {
  sm: 'h-7 w-7',
  md: 'h-8 w-8',
  lg: 'h-16 w-16',
};

export function BrandLogo({ size = 'md', className = '' }: BrandLogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={`${SIZES[size]} shrink-0 ${className}`}
    >
      <defs>
        <linearGradient id="eduPortalGrad" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#05825b" />
          <stop offset="100%" stopColor="#035c40" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="14" fill="url(#eduPortalGrad)" />
      <rect x="2.5" y="2.5" width="59" height="59" rx="11.5" stroke="#ffffff" strokeOpacity="0.16" strokeWidth="1" />
      <path
        d="M18 20.5C18 18.567 19.567 17 21.5 17H42.5C44.433 17 46 18.567 46 20.5V23.5H24.5V29.5H41.5V35H24.5V41H46V44.5C46 46.433 44.433 48 42.5 48H21.5C19.567 48 18 46.433 18 44.5V20.5Z"
        fill="#ffffff"
      />
      <rect x="40" y="28" width="6" height="8" rx="2" fill="#6ee7b7" />
    </svg>
  );
}
