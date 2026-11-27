import React from "react";
import { useTranslation } from "react-i18next";

/**
 * Hero section.
 * Targeted at SRE/Cloud/DevSecOps roles.
 */
const Hero: React.FC = () => {
  const { t } = useTranslation();

  const roles = [
    t("hero.roleSre"),
    t("hero.roleK8s"),
    t("hero.roleIron"),
  ];

  return (
    <section
      className="relative pt-24 pb-12 sm:pt-28 sm:pb-16 overflow-hidden bg-transparent min-h-[min(100svh,860px)] flex items-center"
      aria-labelledby="hero-title"
      id="home"
    >
      {/* Grid Overlay */}
      <div
        className="absolute inset-0 bg-grid-white bg-blueprints pointer-events-none opacity-[0.03] dark:opacity-[0.05]"
        aria-hidden="true"
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
        <div className="max-w-3xl">
          {/* Eyebrow pill */}
          <div className="inline-flex items-start sm:items-center gap-3 px-4 py-2 rounded-2xl sm:rounded-full bg-surface-raised/50 backdrop-blur-md border border-border-muted text-primary text-[10px] font-mono font-bold uppercase tracking-[0.15em] mb-5 sm:mb-6 animate-fadeIn max-w-full">
            <span
              className="relative flex h-2 w-2 mt-1 sm:mt-0 shrink-0"
              aria-hidden="true"
            >
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary" />
            </span>
            <span className="text-foreground">{t("hero.eyebrow")}</span>
          </div>

          {/* Main heading */}
          <h1
            id="hero-title"
            className="mb-5 sm:mb-6 text-5xl sm:text-7xl lg:text-8xl text-foreground font-display font-bold tracking-tighter uppercase leading-[0.88] relative break-words"
          >
            MAXIMUS
            <br />
            MUKIZA
            <span
              className="text-primary animate-pulse opacity-50"
              aria-hidden="true"
            >
              _
            </span>
          </h1>

          {/* Role chips */}
          <div className="flex flex-wrap gap-2.5 sm:gap-3 mb-6 sm:mb-7">
            {roles.map((role, i) => (
              <div
                key={role}
                className="px-3.5 py-1.5 sm:px-4 sm:py-2 bg-primary/5 border border-primary/15 rounded-lg text-primary text-xs font-mono font-bold uppercase tracking-widest animate-fadeIn"
                style={{ animationDelay: `${200 + i * 100}ms` }}
              >
                {role}
              </div>
            ))}
          </div>

          <p className="text-muted text-base sm:text-lg md:text-xl max-w-2xl leading-relaxed mb-7 sm:mb-8 font-mono">
            <span className="text-primary">{t("hero.quote")}</span>
            <br />
            <br />
            {t("hero.bio")}
          </p>

          <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 sm:gap-4">
            <a
              href="#projects"
              className="min-h-[44px] px-6 sm:px-7 py-3.5 bg-primary text-white dark:text-black font-mono font-bold text-xs sm:text-sm uppercase tracking-widest hover:bg-primary-dark transition-all flex items-center justify-center gap-3 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              {t("hero.btnDeepDive")}
              <span
                className="material-symbols-outlined text-sm group-hover:translate-x-1 transition-transform"
                aria-hidden="true"
              >
                arrow_forward
              </span>
            </a>
            <div className="grid grid-cols-2 sm:flex gap-3 sm:gap-4">
              <a
                href="#internship"
                className="min-h-[44px] px-4 sm:px-6 py-3.5 bg-transparent border border-primary/20 text-foreground font-mono font-bold text-xs sm:text-sm uppercase tracking-widest hover:border-primary/50 hover:text-primary transition-all flex items-center justify-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                {t("hero.ctaInternship", "Internship")}
                <span
                  className="material-symbols-outlined text-sm"
                  aria-hidden="true"
                >
                  work
                </span>
              </a>
              <a
                href="#cv"
                className="min-h-[44px] px-4 sm:px-6 py-3.5 bg-transparent border border-primary/20 text-foreground font-mono font-bold text-xs sm:text-sm uppercase tracking-widest hover:border-primary/50 hover:text-primary transition-all flex items-center justify-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                {t("hero.btnDossier")}
                <span
                  className="material-symbols-outlined text-sm"
                  aria-hidden="true"
                >
                  download
                </span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* ── Scroll cue ───────────────────────────────── */}
      <div
        className="hidden sm:flex absolute bottom-6 left-1/2 -translate-x-1/2 flex-col items-center gap-4 text-muted animate-bounce opacity-40"
        aria-hidden="true"
      >
        <div className="w-px h-10 bg-gradient-to-b from-transparent via-muted to-transparent" />
      </div>
    </section>
  );
};

export default Hero;
