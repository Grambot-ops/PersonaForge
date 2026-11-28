import React from "react";

interface BrandLogoProps {
  size?: number;
  className?: string;
}

/**
 * Architectural M × Dual-Trajectory Lorenz Butterfly monogram.
 * Two precision interlocking trajectories (A lavender, B ice-cyan) meeting at
 * a central bifurcation vertex to form a clean geometric M mark.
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
    <rect
      x="1"
      y="1"
      width="30"
      height="30"
      rx="7"
      className="fill-surface stroke-[var(--border-subtle,var(--border-muted))]"
      strokeWidth="1.2"
    />

    {/* Subtle architectural crosshair ticks */}
    <path
      d="M16 4.5V6.2M16 25.8V27.5"
      stroke="var(--border-muted)"
      strokeWidth="1"
      strokeLinecap="round"
      opacity="0.55"
    />

    {/* Trajectory A (Lavender): left vertical pillar -> crisp upper arc into center bifurcation */}
    <path
      d="M8 23.2V10.6C8 9.1 9.8 8.4 10.8 9.5L16 15.2L20.3 20.0"
      stroke="var(--primary)"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
    />

    {/* Trajectory B (Ice-Cyan): right vertical pillar -> mirrored diverging arc through center */}
    <path
      d="M24 23.2V10.6C24 9.1 22.2 8.4 21.2 9.5L16 15.2L11.7 20.0"
      stroke="var(--accent)"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
    />

    {/* Single central bifurcation node */}
    <circle cx="16" cy="15.2" r="1.5" fill="var(--foreground)" />
  </svg>
);

export default BrandLogo;
