import React, { useEffect, useRef } from "react";

const TAIL_BUCKETS = 6;

const ChaosBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const gridCanvas = document.createElement("canvas");
    const gridCtx = gridCanvas.getContext("2d");

    let animationFrameId: number | null = null;
    let width = window.innerWidth;
    let height = window.innerHeight;

    // Lorenz Attractor constants
    const sigma = 10;
    const rho = 28;
    const beta = 3; // Swapped to 3 for cooler spirals

    let x = 0.1;
    let y = 0;
    let z = 0;

    // Pre-allocated Float32Array ring buffer to eliminate O(N) points.shift() every frame
    const isMobile = window.innerWidth < 768;
    const maxPoints = isMobile ? 800 : 1600;
    const points = new Float32Array(maxPoints * 3);
    let head = 0;
    let count = 0;

    let targetMouseInfluence = 0;
    let currentMouseInfluence = 0;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let prefersReducedMotion = motionQuery.matches;

    const renderStaticGrid = () => {
      gridCanvas.width = width;
      gridCanvas.height = height;
      if (!gridCtx) return;

      gridCtx.clearRect(0, 0, width, height);

      // ── Architectural Grid (SRE/Infrastructure Feel) ──
      gridCtx.strokeStyle = "rgba(191, 148, 255, 0.08)"; // Maximus Lavender Grid
      gridCtx.lineWidth = 0.5;
      const gridSize = 60;

      gridCtx.beginPath();
      const offX = (width / 2) % gridSize;
      const offY = (height / 2) % gridSize;

      for (let i = offX; i < width; i += gridSize) {
        gridCtx.moveTo(i, 0);
        gridCtx.lineTo(i, height);
      }
      for (let i = offY; i < height; i += gridSize) {
        gridCtx.moveTo(0, i);
        gridCtx.lineTo(width, i);
      }
      gridCtx.stroke();

      // Matrix Intersections (crosshairs)
      gridCtx.beginPath();
      const crosshairSize = 3;
      for (let i = offX; i < width; i += gridSize) {
        for (let j = offY; j < height; j += gridSize) {
          gridCtx.moveTo(i - crosshairSize, j);
          gridCtx.lineTo(i + crosshairSize, j);
          gridCtx.moveTo(i, j - crosshairSize);
          gridCtx.lineTo(i, j + crosshairSize);
        }
      }
      gridCtx.strokeStyle = "rgba(191, 148, 255, 0.3)"; // Subtle lavender intersections
      gridCtx.stroke();
    };

    const stepLorenz = (dt: number) => {
      const dx = sigma * (y - x) * dt;
      const dy = (x * (rho - z) - y) * dt;
      const dz = (x * y - beta * z) * dt;

      // Reset if it explodes (Lorenz can be unstable with certain dt)
      if (Math.abs(x) > 100 || Math.abs(y) > 100 || Math.abs(z) > 100) {
        x = 0.1;
        y = 0;
        z = 0;
      }

      x += dx;
      y += dy;
      z += dz;

      points[head * 3] = x;
      points[head * 3 + 1] = y;
      points[head * 3 + 2] = z;

      head = (head + 1) % maxPoints;
      if (count < maxPoints) count++;
    };

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);

      // Composite pre-rendered architectural grid
      ctx.drawImage(gridCanvas, 0, 0);

      if (count <= 1) return;

      // ── Logic Tracing (The Chaos) ──
      const scale = 24;
      const offsetX = width / 2;
      const offsetY = height / 2;

      ctx.lineJoin = "round";
      ctx.lineCap = "round";

      // Batch tail strokes into 6 progressive opacity/width buckets
      const tipStart = Math.max(1, Math.floor(count * 0.98));

      for (let bucket = 0; bucket < TAIL_BUCKETS; bucket++) {
        const startIdx = Math.max(
          1,
          Math.floor((bucket / TAIL_BUCKETS) * tipStart),
        );
        const endIdx = Math.floor(((bucket + 1) / TAIL_BUCKETS) * tipStart);
        if (endIdx <= startIdx) continue;

        const bucketAge = (bucket + 0.5) / TAIL_BUCKETS;
        ctx.lineWidth = 1.0 + bucketAge * 0.5;
        ctx.strokeStyle = `rgba(191, 148, 255, ${(bucketAge * 0.8).toFixed(3)})`;

        ctx.beginPath();
        for (let i = startIdx; i < endIdx; i++) {
          const idx1 = (head - count + i - 1 + maxPoints) % maxPoints;
          const idx2 = (head - count + i + maxPoints) % maxPoints;

          const x1 = points[idx1 * 3] * scale + offsetX;
          const y1 = points[idx1 * 3 + 1] * scale + offsetY;
          const x2 = points[idx2 * 3] * scale + offsetX;
          const y2 = points[idx2 * 3 + 1] * scale + offsetY;

          if (i === startIdx) {
            ctx.moveTo(x1, y1);
          }
          ctx.lineTo(x2, y2);
        }
        ctx.stroke();
      }

      // Hot tip halo (batched soft lavender under-stroke instead of expensive shadowBlur)
      if (count > tipStart) {
        ctx.beginPath();
        for (let i = tipStart; i < count; i++) {
          const idx1 = (head - count + i - 1 + maxPoints) % maxPoints;
          const idx2 = (head - count + i + maxPoints) % maxPoints;

          const x1 = points[idx1 * 3] * scale + offsetX;
          const y1 = points[idx1 * 3 + 1] * scale + offsetY;
          const x2 = points[idx2 * 3] * scale + offsetX;
          const y2 = points[idx2 * 3 + 1] * scale + offsetY;

          if (i === tipStart) {
            ctx.moveTo(x1, y1);
          }
          ctx.lineTo(x2, y2);
        }
        ctx.lineWidth = 5.0;
        ctx.strokeStyle = "rgba(191, 148, 255, 0.35)";
        ctx.stroke();

        // Crisp pure white / silver hot tip core
        ctx.lineWidth = 2.0;
        ctx.strokeStyle = "rgba(255, 255, 255, 0.98)";
        ctx.stroke();
      }
    };

    const stopLoop = () => {
      if (animationFrameId !== null) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
      }
    };

    const render = () => {
      if (document.hidden || prefersReducedMotion) {
        animationFrameId = null;
        return;
      }

      targetMouseInfluence = (mouseRef.current.x / width - 0.5) * 0.05;
      currentMouseInfluence +=
        (targetMouseInfluence - currentMouseInfluence) * 0.05;

      const dt = 0.008 + currentMouseInfluence;
      stepLorenz(dt);
      drawFrame();

      animationFrameId = requestAnimationFrame(render);
    };

    const startLoop = () => {
      if (animationFrameId === null && !document.hidden && !prefersReducedMotion) {
        animationFrameId = requestAnimationFrame(render);
      }
    };

    const renderStaticReducedFrame = () => {
      stopLoop();
      if (count < maxPoints) {
        const remaining = maxPoints - count;
        for (let i = 0; i < remaining; i++) {
          stepLorenz(0.008);
        }
      }
      drawFrame();
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
      renderStaticGrid();
      if (prefersReducedMotion) {
        drawFrame();
      }
    };

    const handleMouseMove = (e: MouseEvent | TouchEvent) => {
      if ("touches" in e && e.touches.length > 0) {
        mouseRef.current.x = e.touches[0].clientX;
        mouseRef.current.y = e.touches[0].clientY;
      } else if ("clientX" in e) {
        mouseRef.current.x = e.clientX;
        mouseRef.current.y = e.clientY;
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      } else if (!prefersReducedMotion) {
        startLoop();
      }
    };

    const handleMotionChange = (event: MediaQueryListEvent) => {
      prefersReducedMotion = event.matches;
      if (prefersReducedMotion) {
        renderStaticReducedFrame();
      } else {
        startLoop();
      }
    };

    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("touchmove", handleMouseMove, { passive: true });
    document.addEventListener("visibilitychange", handleVisibilityChange);
    motionQuery.addEventListener("change", handleMotionChange);

    resize();

    if (prefersReducedMotion) {
      renderStaticReducedFrame();
    } else {
      startLoop();
    }

    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("touchmove", handleMouseMove);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      motionQuery.removeEventListener("change", handleMotionChange);
      stopLoop();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="w-full h-full pointer-events-none opacity-80 dark:opacity-40"
    />
  );
};

export default ChaosBackground;
