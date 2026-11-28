import React from "react";

interface BrandLogoProps {
  size?: number;
  className?: string;
}

/**
 * The "m." mark: main logo of mmt-labs.be. Same geometry as public/favicon.svg
 * and the app icons. The cyan dot echoes the glowing head of the trajectories
 * in the Lorenz background, which is the brand's signature symbol.
 */
const BrandLogo: React.FC<BrandLogoProps> = ({ size = 28, className = "" }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className={`shrink-0 ${className}`}
  >
    <path
      d="M5 24.5 V14 a4.25 4.25 0 0 1 8.5 0 V24.5 M13.5 14 a4.25 4.25 0 0 1 8.5 0 V24.5"
      stroke="var(--foreground)"
      strokeWidth="2.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="26.4" cy="22.9" r="2.2" fill="var(--accent)" />
  </svg>
);

export default BrandLogo;
