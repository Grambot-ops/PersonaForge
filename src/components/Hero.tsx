import React, { useEffect, useState, useCallback } from "react";
import { useTranslation } from "react-i18next";

interface LorenzTelemetryDetail {
  divergence?: number;
  sigma?: number;
  rho?: number;
  beta?: number;
  reducedMotion?: boolean;
}

/**
 * Asymmetric Editorial Hero section.
 * Left editorial column leaves the right canvas open for the live 3D Dual-Trajectory
 * RK4 Lorenz Butterfly Effect, paired with a compact live telemetry micro-HUD.
 */
const Hero: React.FC = () => {
  const { t } = useTranslation();
  const publicUrl = import.meta.env.BASE_URL;

  const [telemetry, setTelemetry] = useState({
    divergence: 0,
    sigma: 10,
    rho: 28,
    beta: 2.667,
    reducedMotion: false,
  });

  useEffect(() => {
    const handleTelemetry = (event: Event) => {
      const customEvent = event as CustomEvent<LorenzTelemetryDetail>;
      const detail = customEvent.detail;
      if (!detail) return;
      setTelemetry((prev) => ({
        divergence:
          typeof detail.divergence === "number" &&
          Number.isFinite(detail.divergence)
            ? detail.divergence
            : prev.divergence,
        sigma: typeof detail.sigma === "number" ? detail.sigma : prev.sigma,
        rho: typeof detail.rho === "number" ? detail.rho : prev.rho,
        beta: typeof detail.beta === "number" ? detail.beta : prev.beta,
        reducedMotion:
          typeof detail.reducedMotion === "boolean"
            ? detail.reducedMotion
            : prev.reducedMotion,
      }));
    };

    window.addEventListener("lorenz:telemetry", handleTelemetry);
    return () => {
      window.removeEventListener("lorenz:telemetry", handleTelemetry);
    };
  }, []);

  const handleResetAttractor = useCallback(() => {
    setTelemetry((prev) => ({ ...prev, divergence: 0 }));
    window.dispatchEvent(new CustomEvent("lorenz:reset"));
  }, []);

  const handlePlatformJump = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>) => {
      const target =
        document.getElementById("vanroey") ??
        document.getElementById("internship");
      if (!target) return;
      e.preventDefault();
      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      target.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    },
    [],
  );

  return (
    <section
      id="home"
      aria-labelledby="hero-title"
      className="relative min-h-[min(100svh,880px)] pt-24 pb-12 sm:pt-28 sm:pb-16 lg:pt-32 lg:pb-20 flex flex-col justify-center overflow-hidden bg-transparent"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
        {/* Asymmetric left editorial column leaving right canvas open for the 3D attractor */}
        <div className="lg:max-w-[60%]">
          {/* Live status eyebrow */}
          <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-md bg-surface/70 backdrop-blur-sm border border-[var(--border-subtle,var(--border-muted))] mb-6 max-w-full">
            <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-60" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-accent" />
            </span>
            <span className="font-mono text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.12em] text-muted leading-snug">
              {t(
                "hero.eyebrow",
                "DEVSECOPS & AI INFRASTRUCTURE ENGINEER @ VANROEY · MSC CYBERSECURITY @ UNIVERSITY WEST",
              )}
            </span>
          </div>

          {/* Monumental display headline */}
          <h1
            id="hero-title"
            className="font-display font-bold uppercase tracking-[-0.03em] leading-[0.95] text-foreground text-[clamp(3rem,8vw,6.25rem)]"
          >
            <span className="block">{t("hero.headlineFirst", "MAXIMUS")}</span>
            <span className="block">{t("hero.headlineLast", "MUKIZA")}</span>
          </h1>

          {/* Iconic quote in refined mono accent (no side-tab border-l-4) */}
          <p className="mt-5 sm:mt-6 font-mono text-xs sm:text-sm tracking-tight text-muted flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <span className="text-primary font-medium">
              {t("hero.quote", '"Hesitation is defeat."')}
            </span>
            <span aria-hidden="true" className="text-border-muted">
              —
            </span>
            <span className="text-foreground/80">
              {t("hero.quoteAuthor", "Isshin")}
            </span>
          </p>

          {/* Work-first engineering lead */}
          <p className="mt-4 sm:mt-5 font-sans text-base sm:text-lg text-muted leading-relaxed max-w-[58ch]">
            {t(
              "hero.lead",
              "Building secure Azure platforms, shift-left supply-chain CI/CD, and self-hosted vLLM inference on NVIDIA DGX Spark for Security Operations.",
            )}
          </p>

          {/* Three crisp CTAs comfortably above the fold */}
          <div className="mt-7 sm:mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#vanroey"
              onClick={handlePlatformJump}
              className="min-h-[44px] px-5 sm:px-6 py-2.5 rounded-md bg-primary text-white dark:text-black font-sans font-medium text-sm hover:bg-primary-dark transition-colors inline-flex items-center justify-center gap-2 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <span>{t("hero.ctaPlatform", "VanRoey Platform")}</span>
              <span
                className="material-symbols-outlined text-base transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              >
                arrow_forward
              </span>
            </a>

            <a
              href="#projects"
              className="min-h-[44px] px-5 py-2.5 rounded-md bg-surface/80 backdrop-blur-sm border border-[var(--border-subtle,var(--border-muted))] text-foreground font-sans font-medium text-sm hover:border-primary/60 hover:text-primary transition-colors inline-flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <span>{t("hero.ctaProjects", "Selected Projects")}</span>
            </a>

            <a
              href={`${publicUrl}CV_Maximus.pdf`}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] px-4 py-2.5 rounded-md bg-transparent border border-transparent hover:border-[var(--border-subtle,var(--border-muted))] hover:bg-surface/60 text-muted hover:text-foreground font-sans font-medium text-sm transition-colors inline-flex items-center justify-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <span>{t("hero.ctaCV", "View CV (PDF)")}</span>
              <span
                className="material-symbols-outlined text-base"
                aria-hidden="true"
              >
                arrow_outward
              </span>
            </a>
          </div>
        </div>
      </div>

      {/* Live Lorenz telemetry HUD: hidden until the visitor hovers the
          butterfly or tabs to Reset. The hover zone is the right side of the
          whole section, because the butterfly is drawn relative to the
          viewport (ChaosBackground: centre at 72% x, 48% y), not the content
          column. The box itself stays aligned with the content column's
          right edge. Not shown on touch-sized screens (no hover). */}
      <div className="hidden lg:flex absolute inset-y-0 right-0 w-[42%] z-10 items-end justify-end pb-20 pr-[max(2rem,calc((100vw-80rem)/2+2rem))] group/hud">
        <div
          className="inline-flex flex-col gap-2 w-auto px-3.5 py-2.5 rounded-md bg-surface/75 backdrop-blur-md border border-[var(--border-subtle,var(--border-muted))] font-mono text-[11px] tabular-nums text-muted opacity-0 translate-y-1 transition duration-300 group-hover/hud:opacity-100 group-hover/hud:translate-y-0 group-focus-within/hud:opacity-100 group-focus-within/hud:translate-y-0 motion-reduce:transition-none"
          aria-label={t("hero.chaosLabel", "Lorenz Attractor Telemetry")}
        >
          {/* Legend & initial perturbation */}
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5 text-foreground">
                <span
                  className="h-2 w-2 rounded-full bg-primary"
                  aria-hidden="true"
                />
                <span>A</span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-foreground">
                <span
                  className="h-2 w-2 rounded-full bg-accent"
                  aria-hidden="true"
                />
                <span>B</span>
              </span>
              <span className="text-muted">Δ₀ = 1e-5</span>
            </div>

            <button
              type="button"
              onClick={handleResetAttractor}
              className="min-h-[44px] min-w-[44px] md:min-h-[30px] md:min-w-0 -my-2 md:my-0 px-2.5 py-1 rounded border border-[var(--border-subtle,var(--border-muted))] bg-background/60 text-foreground hover:border-primary/60 hover:text-primary transition-colors inline-flex items-center justify-center gap-1 text-[11px] font-mono focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <span
                className="material-symbols-outlined text-xs"
                aria-hidden="true"
              >
                restart_alt
              </span>
              <span>{t("hero.chaosReset", "Reset Δ₀")}</span>
            </button>
          </div>

          {/* Parameters & live divergence */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1.5 border-t border-[var(--border-subtle,var(--border-muted))]">
            <span>
              σ {telemetry.sigma.toFixed(1)} · ρ {telemetry.rho.toFixed(1)} · β{" "}
              {telemetry.beta.toFixed(3)}
            </span>
            <span className="text-foreground font-medium">
              ‖A − B‖ = {telemetry.divergence.toFixed(2)}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
