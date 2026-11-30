import { useId } from "react";

// The Napas logo ("Breeze"), drawn inline so it's crisp at any size and needs no download.
// Same drawing as assets/logo.svg, with rounded corners like an app icon.
export default function Logo({ size = 40, className = "" }: { size?: number; className?: string }) {
  // Each logo on the page needs its own gradient id, or they'd clash.
  const gradientId = useId();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2A7F64" />
          <stop offset="1" stopColor="#2B6FA3" />
        </linearGradient>
      </defs>
      <rect width="100" height="100" rx="22" fill={`url(#${gradientId})`} />
      <g stroke="#FFFFFF" strokeWidth="7" strokeLinecap="round" fill="none">
        <path d="M20 38 H56 C66 38 70 30 65 24 C60 19 52 22 53 29" />
        <path d="M20 52 H78" />
        <path d="M20 66 H50 C60 66 64 74 59 80 C54 85 46 82 47 75" />
      </g>
    </svg>
  );
}
