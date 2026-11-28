import React, { useEffect, useId, useState } from "react";

interface BrandLogoProps {
  size?: number;
  className?: string;
}

/**
 * Architectural M × Dual-Trajectory Lorenz Butterfly monogram.
 * Two precision interlocking trajectories (A lavender, B ice-cyan) meeting at
 * a central bifurcation vertex to form a clean geometric M mark.
 */
const CurrentMark: React.FC<BrandLogoProps> = ({
  size = 28,
  className = "",
}) => (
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

// Two trajectories of the real Lorenz system (RK4, dt 0.004, projected with
// the background's camera), started 1.2 apart: one wing each, diverging.
const BUTTERFLY_A =
  "M14.89 16.90 L14.82 17.15 L14.76 17.39 L14.69 17.62 L14.63 17.84 L14.57 18.06 L14.51 18.27 L14.44 18.47 L14.38 18.66 L14.31 18.85 L14.24 19.03 L14.17 19.21 L14.09 19.38 L14.01 19.54 L13.93 19.70 L13.84 19.85 L13.75 19.99 L13.65 20.12 L13.54 20.25 L13.43 20.37 L13.31 20.48 L13.18 20.59 L13.04 20.69 L12.89 20.77 L12.74 20.85 L12.57 20.92 L12.39 20.97 L12.20 21.02 L12.00 21.05 L11.79 21.06 L11.57 21.06 L11.33 21.05 L11.08 21.01 L10.81 20.96 L10.53 20.89 L10.24 20.79 L9.93 20.66 L9.62 20.51 L9.29 20.33 L8.95 20.12 L8.60 19.88 L8.25 19.60 L7.89 19.28 L7.54 18.93 L7.18 18.54 L6.84 18.11 L6.52 17.64 L6.21 17.14 L5.93 16.60 L5.68 16.04 L5.48 15.45 L5.32 14.86 L5.22 14.26 L5.17 13.66 L5.19 13.08 L5.28 12.53 L5.43 12.02 L5.65 11.56 L5.93 11.16 L6.26 10.82 L6.65 10.56 L7.08 10.37 L7.54 10.25 L8.03 10.21 L8.53 10.24 L9.04 10.33 L9.55 10.47 L10.04 10.67 L10.52 10.90 L10.98 11.16 L11.41 11.44 L11.82 11.75 L12.20 12.06 L12.55 12.38 L12.88 12.70 L13.17 13.03 L13.44 13.35 L13.68 13.66 L13.90 13.97 L14.10 14.27 L14.27 14.57 L14.43 14.86 L14.56 15.14 L14.68 15.42 L14.79 15.69 L14.88 15.95 L14.96 16.20 L15.03 16.45 L15.09 16.70 L15.14 16.94 L15.19 17.17 L15.22 17.40 L15.25 17.62 L15.28 17.84 L15.30 18.06 L15.31 18.27 L15.32 18.48 L15.33 18.68 L15.33 18.88 L15.33 19.07 L15.33 19.26 L15.32 19.45 L15.32 19.63 L15.31 19.81 L15.29 19.99 L15.28 20.16 L15.26 20.32 L15.24 20.49 L15.21 20.65 L15.19 20.81 L15.16 20.96 L15.13 21.11 L15.09 21.25 L15.06 21.40 L15.02 21.54 L14.97 21.67 L14.93 21.80 L14.88 21.93 L14.82 22.05 L14.76 22.17 L14.70 22.29 L14.63 22.40 L14.55 22.51 L14.47 22.61 L14.39 22.71 L14.30 22.81 L14.20 22.90 L14.09 22.98 L13.97 23.06 L13.85 23.14 L13.71 23.20 L13.56 23.26 L13.41 23.32 L13.24 23.36 L13.06 23.40 L12.86 23.42 L12.65 23.44 L12.43 23.44 L12.18 23.43 L11.92 23.40 L11.64 23.35 L11.35 23.29 L11.03 23.20 L10.69 23.09 L10.33 22.96 L9.95 22.79 L9.55 22.59 L9.13 22.35 L8.68 22.07 L8.23 21.74 L7.75 21.37 L7.27 20.94 L6.78 20.45 L6.29 19.91 L5.81 19.31 L5.34 18.64 L4.90 17.92 L4.50 17.14 L4.15 16.31 L3.86 15.45 L3.65 14.56 L3.53 13.67 L3.50 12.79 L3.58 11.94 L3.77 11.15 L4.06 10.43 L4.46 9.81 L4.96 9.30 L5.54 8.92 L6.18 8.66 L6.88 8.52 L7.61 8.51 L8.35 8.60 L9.10 8.79 L9.83 9.05 L10.53 9.38 L11.19 9.76 L11.82 10.16 L12.40 10.59 L12.94 11.02 L13.42 11.46 L13.87 11.88 L14.27 12.30 L14.63 12.70 L14.95 13.09 L15.24 13.46 L15.50 13.82 L15.73 14.16 L15.94 14.48 L16.12 14.79 L16.28 15.09 L16.43 15.38 L16.56 15.65 L16.69 15.92 L16.80 16.17 L16.90 16.42 L16.99 16.66 L17.08 16.89 L17.16 17.12 L17.24 17.34 L17.32 17.55 L17.40 17.76 L17.47 17.96 L17.55 18.16 L17.63 18.35 L17.71 18.53 L17.79 18.71 L17.87 18.89 L17.96 19.06 L18.06 19.22 L18.15 19.37 L18.26 19.52 L18.37 19.67 L18.48 19.80 L18.61 19.93 L18.74 20.05 L18.87 20.17 L19.02 20.27 L19.17 20.37 L19.34 20.45 L19.51 20.53 L19.70 20.59 L19.89 20.64 L20.10 20.68 L20.31 20.70 L20.54 20.71 L20.78 20.70 L21.03 20.68 L21.29 20.63 L21.56 20.56 L21.84 20.46 L22.13 20.34 L22.42 20.20 L22.73 20.02 L23.03 19.81 L23.34 19.57 L23.65 19.30 L23.95 18.99 L24.25 18.65 L24.53 18.27 L24.80 17.85 L25.04 17.40 L25.26 16.93 L25.45 16.42 L25.59 15.90 L25.70 15.35 L25.76 14.81 L25.77 14.26 L25.73 13.72 L25.63 13.19 L25.48 12.70 L25.28 12.24 L25.03 11.83 L24.74 11.47 L24.41 11.17 L24.04 10.93 L23.65 10.76 L23.24 10.64 L22.82 10.59 L22.39 10.60";
const BUTTERFLY_B =
  "M15.34 16.85 L15.25 17.12 L15.17 17.37 L15.09 17.62 L15.02 17.86 L14.95 18.08 L14.88 18.31 L14.82 18.52 L14.76 18.73 L14.69 18.92 L14.63 19.12 L14.57 19.30 L14.50 19.48 L14.43 19.66 L14.36 19.82 L14.28 19.99 L14.20 20.14 L14.12 20.29 L14.03 20.43 L13.94 20.57 L13.84 20.70 L13.73 20.82 L13.62 20.94 L13.50 21.05 L13.37 21.15 L13.23 21.24 L13.08 21.32 L12.92 21.40 L12.76 21.46 L12.58 21.52 L12.39 21.56 L12.18 21.59 L11.97 21.60 L11.74 21.60 L11.49 21.59 L11.24 21.56 L10.96 21.50 L10.67 21.43 L10.37 21.33 L10.05 21.21 L9.72 21.05 L9.37 20.87 L9.01 20.66 L8.64 20.40 L8.26 20.12 L7.88 19.79 L7.49 19.42 L7.10 19.01 L6.73 18.55 L6.36 18.05 L6.02 17.51 L5.70 16.94 L5.41 16.32 L5.17 15.69 L4.98 15.03 L4.85 14.36 L4.79 13.70 L4.79 13.05 L4.87 12.43 L5.02 11.86 L5.25 11.33 L5.55 10.88 L5.92 10.50 L6.34 10.20 L6.82 9.98 L7.33 9.86 L7.87 9.81 L8.42 9.84 L8.98 9.94 L9.54 10.11 L10.08 10.33 L10.61 10.58 L11.11 10.87 L11.58 11.19 L12.03 11.52 L12.44 11.86 L12.82 12.21 L13.16 12.56 L13.48 12.90 L13.76 13.24 L14.02 13.58 L14.25 13.90 L14.46 14.22 L14.64 14.53 L14.81 14.82 L14.95 15.12 L15.08 15.40 L15.19 15.67 L15.30 15.94 L15.38 16.20 L15.46 16.46 L15.53 16.70 L15.59 16.95 L15.65 17.18 L15.69 17.42 L15.74 17.64 L15.77 17.87 L15.81 18.08 L15.84 18.30 L15.86 18.51 L15.89 18.71 L15.91 18.91 L15.93 19.11 L15.95 19.30 L15.97 19.49 L15.99 19.68 L16.01 19.86 L16.03 20.04 L16.04 20.22 L16.06 20.39 L16.08 20.55 L16.10 20.72 L16.12 20.88 L16.14 21.04 L16.16 21.19 L16.18 21.35 L16.21 21.50 L16.23 21.64 L16.26 21.78 L16.29 21.92 L16.32 22.06 L16.35 22.19 L16.39 22.33 L16.43 22.45 L16.47 22.58 L16.51 22.70 L16.56 22.82 L16.61 22.94 L16.67 23.05 L16.73 23.16 L16.79 23.27 L16.86 23.38 L16.94 23.48 L17.02 23.58 L17.11 23.68 L17.20 23.77 L17.30 23.86 L17.41 23.95 L17.53 24.03 L17.66 24.11 L17.80 24.18 L17.95 24.25 L18.11 24.31 L18.29 24.37 L18.48 24.42 L18.68 24.46 L18.90 24.49 L19.14 24.51 L19.39 24.52 L19.67 24.52 L19.96 24.50 L20.28 24.47 L20.61 24.41 L20.97 24.33 L21.36 24.22 L21.76 24.09 L22.19 23.91 L22.65 23.70 L23.12 23.45 L23.61 23.14 L24.12 22.78 L24.64 22.35 L25.17 21.86 L25.69 21.30 L26.21 20.67 L26.70 19.95 L27.16 19.16 L27.58 18.29 L27.93 17.35 L28.22 16.36 L28.41 15.32 L28.50 14.25 L28.47 13.19 L28.33 12.14 L28.07 11.15 L27.68 10.24 L27.19 9.44 L26.59 8.75 L25.92 8.21 L25.18 7.82 L24.39 7.58 L23.59 7.48 L22.78 7.51 L21.98 7.66 L21.21 7.91 L20.48 8.23 L19.79 8.62 L19.15 9.05 L18.57 9.52 L18.03 9.99 L17.55 10.47 L17.11 10.95 L16.72 11.42 L16.36 11.87 L16.05 12.31 L15.77 12.74 L15.52 13.14 L15.30 13.53 L15.10 13.90 L14.92 14.25 L14.76 14.58 L14.62 14.90 L14.49 15.21 L14.37 15.50 L14.25 15.77 L14.15 16.04 L14.05 16.29 L13.96 16.54 L13.87 16.77 L13.78 16.99 L13.69 17.20 L13.61 17.41 L13.52 17.60 L13.43 17.79 L13.34 17.97 L13.24 18.13 L13.14 18.29 L13.04 18.44 L12.93 18.59 L12.82 18.72 L12.70 18.84 L12.57 18.95 L12.44 19.06 L12.30 19.15 L12.15 19.23 L12.00 19.30 L11.83 19.36 L11.66 19.41 L11.48 19.44 L11.29 19.46 L11.09 19.46 L10.88 19.44 L10.66 19.41 L10.44 19.36 L10.20 19.29 L9.96 19.20 L9.71 19.09 L9.45 18.96 L9.19 18.80 L8.92 18.62 L8.66 18.41 L8.39 18.18 L8.13 17.92 L7.87 17.64 L7.62 17.33 L7.38 16.99 L7.16 16.63 L6.96 16.26 L6.78 15.86 L6.63 15.46 L6.51 15.04 L6.43 14.62 L6.38 14.21 L6.37 13.80 L6.41 13.41 L6.49 13.04 L6.61 12.70 L6.77 12.39 L6.97 12.12 L7.21 11.89";

const svgProps = (size: number, className: string) => ({
  width: size,
  height: size,
  viewBox: "0 0 32 32",
  fill: "none",
  xmlns: "http://www.w3.org/2000/svg",
  "aria-hidden": true,
  className: `shrink-0 ${className}`,
});

const ButterflyMark: React.FC<BrandLogoProps> = ({
  size = 28,
  className = "",
}) => (
  <svg {...svgProps(size, className)}>
    <path
      d={BUTTERFLY_B}
      stroke="var(--accent)"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d={BUTTERFLY_A}
      stroke="var(--primary)"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const MMMark: React.FC<BrandLogoProps> = ({ size = 28, className = "" }) => {
  const gradientId = `mm-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return (
    <svg {...svgProps(size, className)}>
      <defs>
        <linearGradient
          id={gradientId}
          x1="4"
          y1="0"
          x2="28"
          y2="0"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="var(--primary)" />
          <stop offset="1" stopColor="var(--accent)" />
        </linearGradient>
      </defs>
      <path
        d="M4 24 V9 L10 18.5 L16 9 L22 18.5 L28 9 V24"
        stroke={`url(#${gradientId})`}
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="16" cy="24" r="1.9" fill="var(--accent)" />
    </svg>
  );
};

const MDotMark: React.FC<BrandLogoProps> = ({ size = 28, className = "" }) => (
  <svg {...svgProps(size, className)}>
    <path
      d="M6 24 V13.5 a4.25 4.25 0 0 1 8.5 0 V24 M14.5 13.5 a4.25 4.25 0 0 1 8.5 0 V24"
      stroke="var(--foreground)"
      strokeWidth="2.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="27.2" cy="22.4" r="2.1" fill="var(--accent)" />
  </svg>
);

// "m" + Lorenz wings: the two arches are the butterfly's two wings.
// Same start, different destination: the cyan path is the one that drifted.
const WingsMark: React.FC<BrandLogoProps> = ({ size = 28, className = "" }) => (
  <svg {...svgProps(size, className)}>
    <path
      d="M13.5 25 V14 C13.5 5.8 23 5.8 23 14 V25"
      stroke="var(--accent)"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M4.5 25 V14 C4.5 7.6 13.5 7.6 13.5 14 V25"
      stroke="var(--primary)"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="28" cy="23.2" r="2.05" fill="var(--accent)" />
  </svg>
);

const divergingMark =
  (
    mWidth: number,
    pathWidth: number,
    dot: [number, number, number],
    arc: string,
  ) =>
  ({ size = 28, className = "" }: BrandLogoProps) => (
    <svg {...svgProps(size, className)}>
      <path
        d={arc}
        stroke="var(--accent)"
        strokeWidth={pathWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={dot[0]} cy={dot[1]} r={dot[2]} fill="var(--accent)" />
      <path
        d="M5 25 V14 C5 7.6 13.5 7.6 13.5 14 V25 M13.5 14 C13.5 7.6 22 7.6 22 14 V25"
        stroke="var(--primary)"
        strokeWidth={mWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );

const DivergeMark = divergingMark(
  2.6,
  2.2,
  [27, 21.4, 2.05],
  "M13.5 14 C13.5 5.4 26.6 4.4 27 17.2",
);
const GritMark = divergingMark(
  3.2,
  1.45,
  [27.2, 21.3, 1.75],
  "M13.5 14 C13.5 5 26.8 4 27.2 17.6",
);

type LogoVariant =
  "current" | "butterfly" | "mm" | "mdot" | "wings" | "diverge" | "grit";
const MARKS: Record<LogoVariant, React.FC<BrandLogoProps>> = {
  current: CurrentMark,
  butterfly: ButterflyMark,
  mm: MMMark,
  mdot: MDotMark,
  wings: WingsMark,
  diverge: DivergeMark,
  grit: GritMark,
};

// The design preview panel (dev / ?ab only) sets <html data-logo>; visitors
// always get "current" until a concept is chosen.
const readLogo = (): LogoVariant => {
  if (typeof document === "undefined") return "current";
  const v = document.documentElement.dataset.logo;
  return v && v in MARKS ? (v as LogoVariant) : "current";
};

const BrandLogo: React.FC<BrandLogoProps> = (props) => {
  const [variant, setVariant] = useState<LogoVariant>("current");
  useEffect(() => {
    setVariant(readLogo());
    const observer = new MutationObserver(() => setVariant(readLogo()));
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-logo"],
    });
    return () => observer.disconnect();
  }, []);
  const Mark = MARKS[variant];
  return <Mark {...props} />;
};

export default BrandLogo;
