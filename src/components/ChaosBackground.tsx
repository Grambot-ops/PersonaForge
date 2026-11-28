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

type Deriv = (x: number, y: number, z: number, out: Float64Array) => void;

interface ChaosSystem {
  id: "lorenz";
  deriv: Deriv;
  dt: number;
  init: [number, number, number];
  // Centre of the attractor's bounding box and a scale factor that gives it
  // the same on-screen size as the Lorenz butterfly (measured offline by
  // integrating 40k RK4 steps of each system).
  center: [number, number, number];
  scaleMul: number;
  settle: number;
  // Camera angle that shows the attractor's structure (discs from above,
  // 3-fold symmetric systems along their diagonal).
  yaw: number;
  pitch: number;
  // Record every Nth step in the trail: slow systems need a longer trail to
  // show their shape, without moving faster on screen.
  stride: number;
}

const LORENZ: ChaosSystem = {
  id: "lorenz",
  deriv: (x, y, z, o) => {
    o[0] = SIGMA * (y - x);
    o[1] = x * (RHO - z) - y;
    o[2] = x * y - BETA * z;
  },
  dt: DT,
  init: [0.1, 0, 0],
  center: [0, 0, 25],
  scaleMul: 1,
  settle: SETTLE_STEPS,
  yaw: -0.68,
  pitch: 0.16,
  stride: 1,
};

const k1 = new Float64Array(3);
const k2 = new Float64Array(3);
const k3 = new Float64Array(3);
const k4 = new Float64Array(3);

function rk4Step(s: Vec3, sys: ChaosSystem): void {
  const { x, y, z } = s;
  const dt = sys.dt;
  sys.deriv(x, y, z, k1);
  sys.deriv(
    x + 0.5 * dt * k1[0],
    y + 0.5 * dt * k1[1],
    z + 0.5 * dt * k1[2],
    k2,
  );
  sys.deriv(
    x + 0.5 * dt * k2[0],
    y + 0.5 * dt * k2[1],
    z + 0.5 * dt * k2[2],
    k3,
  );
  sys.deriv(x + dt * k3[0], y + dt * k3[1], z + dt * k3[2], k4);
  s.x = x + (dt / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]);
  s.y = y + (dt / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
  s.z = z + (dt / 6) * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2]);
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
    let stepCounter = 0;

    const stateA: Vec3 = { x: 0.1, y: 0, z: 0 };
    const stateB: Vec3 = { x: 0.1 + DELTA_ZERO, y: 0, z: 0 };

    // Mouse parallax target/current in normalized [-1, 1]
    let targetNormX = 0;
    let targetNormY = 0;
    let currentYawOffset = 0;
    let currentPitchOffset = 0;
    let ambientYaw = 0;

    let scrollOpacity = 1;
    const system: ChaosSystem = LORENZ;
    let scaleBoost = 1;
    let centerShift = 0; // fraction of the width the centre moves left
    let resting = false; // paused (still and faint) behind the reading sections
    let lastFrameTime = 0;
    let stepAccumulator = 0;
    let lastTelemetryTime = 0;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let prefersReducedMotion = motionQuery.matches;

    const getPalette = (): Palette => (isDark ? DARK_PALETTE : LIGHT_PALETTE);

    const setInitialStates = () => {
      const [ix, iy, iz] = system.init;
      stateA.x = ix;
      stateA.y = iy;
      stateA.z = iz;
      stateB.x = ix + DELTA_ZERO;
      stateB.y = iy;
      stateB.z = iz;
    };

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
      rk4Step(stateA, system);
      rk4Step(stateB, system);

      if (
        !Number.isFinite(stateA.x) ||
        !Number.isFinite(stateB.x) ||
        Math.abs(stateA.x) > 150 ||
        Math.abs(stateB.x) > 150
      ) {
        setInitialStates();
        head = 0;
        count = 0;
        return;
      }

      stepCounter++;
      if (record && stepCounter % system.stride === 0) {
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
      setInitialStates();
      head = 0;
      count = 0;
      stepAccumulator = 0;

      const silentSteps = Math.max(0, system.settle - warmupTrail);
      for (let i = 0; i < silentSteps; i++) {
        advanceSystem(false);
      }
      for (let i = 0; i < warmupTrail * system.stride; i++) {
        advanceSystem(true);
      }
    };

    const seedReducedStaticFrame = () => {
      setInitialStates();
      head = 0;
      count = 0;

      const settle = REDUCED_SETTLE_STEPS;
      for (let i = 0; i < settle; i++) {
        advanceSystem(false);
      }
      for (let i = 0; i < REDUCED_RENDER_STEPS * system.stride; i++) {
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
      const centerX = (isDesktop ? 0.72 - centerShift : 0.52) * width;
      const centerY = isDesktop ? height * 0.48 : height * 0.42;
      const scale =
        (isDesktop
          ? Math.min(width, height) * 0.0112
          : Math.min(width, height) * 0.0095) *
        system.scaleMul *
        scaleBoost;
      const baseAlpha = isDesktop ? (isDark ? 0.92 : 0.82) : 0.42;
      const [sysCx, sysCy, sysCz] = system.center;

      // 3D perspective camera oriented face-on to the x=y wing diagonal (-π/4 ≈ -0.785)
      // with slight perspective offset for sculptural 3D depth
      const yaw = system.yaw + ambientYaw + currentYawOffset;
      const pitch = system.pitch + currentPitchOffset;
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
        const cx = px - sysCx;
        const cy = py - sysCy;
        const cz = pz - sysCz;

        const rx = cx * cosYaw - cy * sinYaw;
        const ry = cx * sinYaw + cy * cosYaw;

        const rz = cz * cosPitch - ry * sinPitch;
        const depth = ry * cosPitch + cz * sinPitch;

        // Depth in Lorenz-equivalent units, so perspective is the same for
        // every attractor whatever its native size.
        const persp = focal / (focal + depth * system.scaleMul * 0.55);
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
        const chordAlpha = Math.min(0.45, (divergence - 0.35) / 14) * baseAlpha;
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
      if (document.hidden || prefersReducedMotion || resting) {
        animationFrameId = null;
        return;
      }

      const elapsedMs = lastFrameTime
        ? Math.min(now - lastFrameTime, 50)
        : 16.67;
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
        !resting
      ) {
        lastFrameTime = performance.now();
        animationFrameId = requestAnimationFrame(render);
      }
    };

    // Grow + rest: as the visitor leaves the hero the butterfly grows, dims
    // and drifts toward the centre; while the reading sections (About to CV)
    // are in view it stops and fades to ~11% so it never competes with text;
    // at Contact it wakes up again as a closing bookend.
    const updateScrollState = () => {
      const vh = Math.max(window.innerHeight, 1);
      const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

      const p = clamp01(window.scrollY / (vh * 0.9));
      scaleBoost = 1 + 1.3 * clamp01(window.scrollY / (vh * 1.4));
      centerShift = 0.14 * p;

      const about = document.getElementById("about");
      const contact = document.getElementById("contact");
      const restIn = about
        ? clamp01((vh * 0.75 - about.getBoundingClientRect().top) / (vh * 0.5))
        : 0;
      const wakeUp = contact
        ? clamp01(
            (vh * 0.85 - contact.getBoundingClientRect().top) / (vh * 0.5),
          )
        : 0;
      const rest = restIn * (1 - wakeUp);

      scrollOpacity = (1 - 0.62 * p) * (1 - 0.72 * rest);
      container.style.opacity = scrollOpacity.toFixed(3);

      const wasResting = resting;
      resting = rest > 0.97;
      if (prefersReducedMotion) {
        drawFrame();
      } else if (resting) {
        if (!wasResting) drawFrame();
        stopLoop();
      } else {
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
      } else if (!prefersReducedMotion && !resting) {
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

    if (!prefersReducedMotion && !resting) {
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
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="w-full h-full block"
      />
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
