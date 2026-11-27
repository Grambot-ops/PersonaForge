import React, { useEffect, useRef } from "react";

const SIGMA = 10;
const RHO = 28;
const BETA = 8 / 3;
const DT = 0.0065;
const DELTA_ZERO = 1e-5;

// Settle strictly from (0.1, 0, 0) & (0.1 + 1e-5, 0, 0) through the initial
// left-lobe transient so the visible bifurcation unfolds over ~6–9 seconds.
const SETTLE_STEPS = 4350;
const INITIAL_WARMUP_TRAIL = 180;
const RESET_WARMUP_TRAIL = 36;
const REDUCED_SETTLE_STEPS = 4900;
const REDUCED_RENDER_STEPS = 900;

const TAIL_BUCKETS = 7;
const STEPS_PER_SECOND = 180;
const TELEMETRY_INTERVAL_MS = 166; // ~6 Hz

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface Palette {
  aRgb: string;
  bRgb: string;
  coreFill: string;
  gridLine: string;
  gridCross: string;
  chordRgb: string;
}

const DARK_PALETTE: Palette = {
  aRgb: "191, 148, 255", // #bf94ff luminous lavender
  bRgb: "0, 240, 255", // #00f0ff ice-cyan
  coreFill: "rgba(248, 246, 255, 0.96)",
  gridLine: "rgba(191, 148, 255, 0.045)",
  gridCross: "rgba(191, 148, 255, 0.18)",
  chordRgb: "226, 232, 255",
};

const LIGHT_PALETTE: Palette = {
  aRgb: "109, 40, 217", // #6d28d9 deep royal violet
  bRgb: "2, 132, 199", // #0284c7 deep cyan-blue
  coreFill: "rgba(24, 18, 43, 0.92)",
  gridLine: "rgba(109, 40, 217, 0.045)",
  gridCross: "rgba(109, 40, 217, 0.16)",
  chordRgb: "76, 56, 130",
};

function rk4Step(s: Vec3, dt: number): void {
  const { x, y, z } = s;

  const k1x = SIGMA * (y - x);
  const k1y = x * (RHO - z) - y;
  const k1z = x * y - BETA * z;

  const x2 = x + 0.5 * dt * k1x;
  const y2 = y + 0.5 * dt * k1y;
  const z2 = z + 0.5 * dt * k1z;
  const k2x = SIGMA * (y2 - x2);
  const k2y = x2 * (RHO - z2) - y2;
  const k2z = x2 * y2 - BETA * z2;

  const x3 = x + 0.5 * dt * k2x;
  const y3 = y + 0.5 * dt * k2y;
  const z3 = z + 0.5 * dt * k2z;
  const k3x = SIGMA * (y3 - x3);
  const k3y = x3 * (RHO - z3) - y3;
  const k3z = x3 * y3 - BETA * z3;

  const x4 = x + dt * k3x;
  const y4 = y + dt * k3y;
  const z4 = z + dt * k3z;
  const k4x = SIGMA * (y4 - x4);
  const k4y = x4 * (RHO - z4) - y4;
  const k4z = x4 * y4 - BETA * z4;

  s.x = x + (dt / 6) * (k1x + 2 * k2x + 2 * k3x + k4x);
  s.y = y + (dt / 6) * (k1y + 2 * k2y + 2 * k3y + k4y);
  s.z = z + (dt / 6) * (k1z + 2 * k2z + 2 * k3z + k4z);
}

const ChaosBackground: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const gridCanvas = document.createElement("canvas");
    const gridCtx = gridCanvas.getContext("2d");

    let animationFrameId: number | null = null;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let isDark = document.documentElement.classList.contains("dark");

    const isMobileInit = window.innerWidth < 768;
    const maxPoints = isMobileInit ? 750 : 1100;

    // Pre-allocated Float32Array ring buffers for zero-GC 60fps rendering
    const trailA = new Float32Array(maxPoints * 3);
    const trailB = new Float32Array(maxPoints * 3);
    let head = 0;
    let count = 0;

    const stateA: Vec3 = { x: 0.1, y: 0, z: 0 };
    const stateB: Vec3 = { x: 0.1 + DELTA_ZERO, y: 0, z: 0 };

    // Mouse parallax target/current in normalized [-1, 1]
    let targetNormX = 0;
    let targetNormY = 0;
    let currentYawOffset = 0;
    let currentPitchOffset = 0;
    let ambientYaw = 0;

    let scrollOpacity = 1;
    let isScrolledPastHero = false;
    let lastFrameTime = 0;
    let stepAccumulator = 0;
    let lastTelemetryTime = 0;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let prefersReducedMotion = motionQuery.matches;

    const getPalette = (): Palette => (isDark ? DARK_PALETTE : LIGHT_PALETTE);

    const pushCurrentStates = () => {
      const idx = head * 3;
      trailA[idx] = stateA.x;
      trailA[idx + 1] = stateA.y;
      trailA[idx + 2] = stateA.z;

      trailB[idx] = stateB.x;
      trailB[idx + 1] = stateB.y;
      trailB[idx + 2] = stateB.z;

      head = (head + 1) % maxPoints;
      if (count < maxPoints) count++;
    };

    const advanceSystem = (record: boolean) => {
      rk4Step(stateA, DT);
      rk4Step(stateB, DT);

      if (
        !Number.isFinite(stateA.x) ||
        !Number.isFinite(stateB.x) ||
        Math.abs(stateA.x) > 150 ||
        Math.abs(stateB.x) > 150
      ) {
        stateA.x = 0.1;
        stateA.y = 0;
        stateA.z = 0;
        stateB.x = 0.1 + DELTA_ZERO;
        stateB.y = 0;
        stateB.z = 0;
        head = 0;
        count = 0;
        return;
      }

      if (record) {
        pushCurrentStates();
      }
    };

    const emitTelemetry = (force = false) => {
      const now = performance.now();
      if (!force && now - lastTelemetryTime < TELEMETRY_INTERVAL_MS) return;
      lastTelemetryTime = now;

      const divergence = Math.hypot(
        stateA.x - stateB.x,
        stateA.y - stateB.y,
        stateA.z - stateB.z,
      );

      window.dispatchEvent(
        new CustomEvent("lorenz:telemetry", {
          detail: {
            divergence,
            sigma: SIGMA,
            rho: RHO,
            beta: 2.667,
            reducedMotion: prefersReducedMotion,
          },
        }),
      );
    };

    const seedLiveTrajectories = (warmupTrail: number) => {
      stateA.x = 0.1;
      stateA.y = 0;
      stateA.z = 0;
      stateB.x = 0.1 + DELTA_ZERO;
      stateB.y = 0;
      stateB.z = 0;
      head = 0;
      count = 0;
      stepAccumulator = 0;

      const silentSteps = Math.max(0, SETTLE_STEPS - warmupTrail);
      for (let i = 0; i < silentSteps; i++) {
        advanceSystem(false);
      }
      for (let i = 0; i < warmupTrail; i++) {
        advanceSystem(true);
      }
    };

    const seedReducedStaticFrame = () => {
      stateA.x = 0.1;
      stateA.y = 0;
      stateA.z = 0;
      stateB.x = 0.1 + DELTA_ZERO;
      stateB.y = 0;
      stateB.z = 0;
      head = 0;
      count = 0;

      for (let i = 0; i < REDUCED_SETTLE_STEPS; i++) {
        advanceSystem(false);
      }
      for (let i = 0; i < REDUCED_RENDER_STEPS; i++) {
        advanceSystem(true);
      }
    };

    const renderStaticGrid = () => {
      gridCanvas.width = Math.round(width * dpr);
      gridCanvas.height = Math.round(height * dpr);
      if (!gridCtx) return;

      gridCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      gridCtx.clearRect(0, 0, width, height);

      const palette = getPalette();
      const gridSize = 72;
      const offX = (width * 0.72) % gridSize;
      const offY = (height * 0.48) % gridSize;

      gridCtx.strokeStyle = palette.gridLine;
      gridCtx.lineWidth = 0.6;
      gridCtx.beginPath();
      for (let gx = offX; gx < width; gx += gridSize) {
        gridCtx.moveTo(gx, 0);
        gridCtx.lineTo(gx, height);
      }
      for (let gy = offY; gy < height; gy += gridSize) {
        gridCtx.moveTo(0, gy);
        gridCtx.lineTo(width, gy);
      }
      gridCtx.stroke();

      gridCtx.strokeStyle = palette.gridCross;
      gridCtx.lineWidth = 0.75;
      gridCtx.beginPath();
      const cross = 2.5;
      for (let gx = offX; gx < width; gx += gridSize) {
        for (let gy = offY; gy < height; gy += gridSize) {
          gridCtx.moveTo(gx - cross, gy);
          gridCtx.lineTo(gx + cross, gy);
          gridCtx.moveTo(gx, gy - cross);
          gridCtx.lineTo(gx, gy + cross);
        }
      }
      gridCtx.stroke();
    };

    const drawFrame = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // Composite architectural coordinate grid
      ctx.drawImage(gridCanvas, 0, 0, width, height);

      if (count <= 1) return;

      const palette = getPalette();
      const isDesktop = width >= 1024;
      const centerX = isDesktop ? width * 0.72 : width * 0.52;
      const centerY = isDesktop ? height * 0.48 : height * 0.42;
      const scale = isDesktop
        ? Math.min(width, height) * 0.0112
        : Math.min(width, height) * 0.0095;
      const baseAlpha = isDesktop ? (isDark ? 0.92 : 0.82) : 0.42;

      // 3D perspective camera oriented face-on to the x=y wing diagonal (-π/4 ≈ -0.785)
      // with slight perspective offset for sculptural 3D depth
      const yaw = -0.68 + ambientYaw + currentYawOffset;
      const pitch = 0.16 + currentPitchOffset;
      const cosYaw = Math.cos(yaw);
      const sinYaw = Math.sin(yaw);
      const cosPitch = Math.cos(pitch);
      const sinPitch = Math.sin(pitch);
      const focal = 115;

      const project = (
        px: number,
        py: number,
        pz: number,
        out: [number, number],
      ) => {
        const cx = px;
        const cy = py;
        const cz = pz - 25;

        const rx = cx * cosYaw - cy * sinYaw;
        const ry = cx * sinYaw + cy * cosYaw;

        const rz = cz * cosPitch - ry * sinPitch;
        const depth = ry * cosPitch + cz * sinPitch;

        const persp = focal / (focal + depth * 0.55);
        out[0] = centerX + rx * scale * persp;
        out[1] = centerY - rz * scale * persp;
      };

      const pt1: [number, number] = [0, 0];
      const pt2: [number, number] = [0, 0];

      ctx.lineJoin = "round";
      ctx.lineCap = "round";

      const drawTrail = (trail: Float32Array, rgb: string) => {
        for (let bucket = 0; bucket < TAIL_BUCKETS; bucket++) {
          const startIdx = Math.max(
            1,
            Math.floor((bucket / TAIL_BUCKETS) * count),
          );
          const endIdx = Math.floor(((bucket + 1) / TAIL_BUCKETS) * count);
          if (endIdx <= startIdx) continue;

          const age = (bucket + 0.65) / TAIL_BUCKETS;
          const alpha = Math.pow(age, 1.45) * 0.88 * baseAlpha;
          ctx.lineWidth = 0.75 + age * 1.15;
          ctx.strokeStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;

          ctx.beginPath();
          for (let i = startIdx; i < endIdx; i++) {
            const idx1 = ((head - count + i - 1 + maxPoints) % maxPoints) * 3;
            const idx2 = ((head - count + i + maxPoints) % maxPoints) * 3;

            if (i === startIdx) {
              project(trail[idx1], trail[idx1 + 1], trail[idx1 + 2], pt1);
              ctx.moveTo(pt1[0], pt1[1]);
            }
            project(trail[idx2], trail[idx2 + 1], trail[idx2 + 2], pt2);
            ctx.lineTo(pt2[0], pt2[1]);
          }
          ctx.stroke();
        }
      };

      // Draw Trajectory A (lavender) and Trajectory B (ice-cyan)
      drawTrail(trailA, palette.aRgb);
      drawTrail(trailB, palette.bRgb);

      // Compute projected head positions
      const headA: [number, number] = [0, 0];
      const headB: [number, number] = [0, 0];
      project(stateA.x, stateA.y, stateA.z, headA);
      project(stateB.x, stateB.y, stateB.z, headB);

      // Faint connecting dashed chord between A's tip and B's tip when diverging
      const divergence = Math.hypot(
        stateA.x - stateB.x,
        stateA.y - stateB.y,
        stateA.z - stateB.z,
      );
      if (divergence > 0.35) {
        const chordAlpha =
          Math.min(0.45, (divergence - 0.35) / 14) * baseAlpha;
        ctx.save();
        ctx.setLineDash([3, 4]);
        ctx.lineWidth = 1;
        ctx.strokeStyle = `rgba(${palette.chordRgb}, ${chordAlpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(headA[0], headA[1]);
        ctx.lineTo(headB[0], headB[1]);
        ctx.stroke();
        ctx.restore();
      }

      // Glowing head tips for A and B (concentric halo + crisp core, zero shadowBlur cost)
      const drawHeadTip = (pos: [number, number], rgb: string) => {
        ctx.fillStyle = `rgba(${rgb}, ${(0.22 * baseAlpha).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(pos[0], pos[1], 8.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = `rgba(${rgb}, ${(0.55 * baseAlpha).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(pos[0], pos[1], 4.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = palette.coreFill;
        ctx.beginPath();
        ctx.arc(pos[0], pos[1], 2.0, 0, Math.PI * 2);
        ctx.fill();
      };

      drawHeadTip(headA, palette.aRgb);
      drawHeadTip(headB, palette.bRgb);
    };

    const stopLoop = () => {
      if (animationFrameId !== null) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
      }
    };

    const render = (now: number) => {
      if (document.hidden || prefersReducedMotion || isScrolledPastHero) {
        animationFrameId = null;
        return;
      }

      const elapsedMs = lastFrameTime ? Math.min(now - lastFrameTime, 50) : 16.67;
      lastFrameTime = now;

      // Smooth mouse parallax rotation (±0.22 rad)
      const targetYaw = targetNormX * 0.22;
      const targetPitch = targetNormY * 0.16;
      currentYawOffset += (targetYaw - currentYawOffset) * 0.06;
      currentPitchOffset += (targetPitch - currentPitchOffset) * 0.06;
      ambientYaw += elapsedMs * 0.000018;

      stepAccumulator += (elapsedMs / 1000) * STEPS_PER_SECOND;
      const stepsToRun = Math.min(Math.floor(stepAccumulator), 6);
      stepAccumulator -= stepsToRun;

      for (let i = 0; i < stepsToRun; i++) {
        advanceSystem(true);
      }

      drawFrame();
      emitTelemetry(false);

      animationFrameId = requestAnimationFrame(render);
    };

    const startLoop = () => {
      if (
        animationFrameId === null &&
        !document.hidden &&
        !prefersReducedMotion &&
        !isScrolledPastHero
      ) {
        lastFrameTime = performance.now();
        animationFrameId = requestAnimationFrame(render);
      }
    };

    const updateScrollState = () => {
      const fadeThreshold = Math.max(window.innerHeight * 0.60, 1);
      const progress = Math.min(1, Math.max(0, window.scrollY / fadeThreshold));
      scrollOpacity = 1 - progress;
      container.style.opacity = scrollOpacity.toFixed(3);

      const wasPast = isScrolledPastHero;
      isScrolledPastHero = window.scrollY >= fadeThreshold;

      if (isScrolledPastHero && !wasPast) {
        stopLoop();
      } else if (!isScrolledPastHero && wasPast && !prefersReducedMotion) {
        startLoop();
      }
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      renderStaticGrid();
      updateScrollState();
      drawFrame();
    };

    const handlePointerMove = (e: MouseEvent | TouchEvent) => {
      let clientX = width * 0.5;
      let clientY = height * 0.5;
      if ("touches" in e && e.touches.length > 0) {
        clientX = e.touches[0].clientX;
        clientY = e.touches[0].clientY;
      } else if ("clientX" in e) {
        clientX = e.clientX;
        clientY = e.clientY;
      }
      targetNormX = (clientX / Math.max(width, 1)) * 2 - 1;
      targetNormY = (clientY / Math.max(height, 1)) * 2 - 1;
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      } else if (!prefersReducedMotion && !isScrolledPastHero) {
        startLoop();
      }
    };

    const handleMotionChange = (event: MediaQueryListEvent) => {
      prefersReducedMotion = event.matches;
      if (prefersReducedMotion) {
        stopLoop();
        seedReducedStaticFrame();
        drawFrame();
        emitTelemetry(true);
      } else {
        seedLiveTrajectories(INITIAL_WARMUP_TRAIL);
        drawFrame();
        emitTelemetry(true);
        startLoop();
      }
    };

    const handleReset = () => {
      if (prefersReducedMotion) {
        seedReducedStaticFrame();
        drawFrame();
        emitTelemetry(true);
        return;
      }
      seedLiveTrajectories(RESET_WARMUP_TRAIL);
      drawFrame();
      emitTelemetry(true);
      startLoop();
    };

    const themeObserver = new MutationObserver(() => {
      const nextDark = document.documentElement.classList.contains("dark");
      if (nextDark !== isDark) {
        isDark = nextDark;
        renderStaticGrid();
        drawFrame();
      }
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    window.addEventListener("resize", resize);
    window.addEventListener("scroll", updateScrollState, { passive: true });
    window.addEventListener("mousemove", handlePointerMove, { passive: true });
    window.addEventListener("touchmove", handlePointerMove, { passive: true });
    window.addEventListener("lorenz:reset", handleReset);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    motionQuery.addEventListener("change", handleMotionChange);

    if (prefersReducedMotion) {
      seedReducedStaticFrame();
    } else {
      seedLiveTrajectories(INITIAL_WARMUP_TRAIL);
    }

    resize();
    emitTelemetry(true);

    if (!prefersReducedMotion && !isScrolledPastHero) {
      startLoop();
    }

    return () => {
      themeObserver.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", updateScrollState);
      window.removeEventListener("mousemove", handlePointerMove);
      window.removeEventListener("touchmove", handlePointerMove);
      window.removeEventListener("lorenz:reset", handleReset);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      motionQuery.removeEventListener("change", handleMotionChange);
      stopLoop();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="relative w-full h-full pointer-events-none transition-opacity duration-150 will-change-[opacity]"
    >
      <canvas ref={canvasRef} aria-hidden="true" className="w-full h-full block" />
      {/* Subtle radial readability vignette over the left Hero typography zone on desktop */}
      <div
        aria-hidden="true"
        className="hidden lg:block absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 56% 78% at 24% 48%, var(--background) 0%, color-mix(in oklch, var(--background) 78%, transparent) 46%, transparent 82%)",
        }}
      />
    </div>
  );
};

export default ChaosBackground;
