import React from "react";
import { useTranslation } from "react-i18next";
import { FaGithub, FaLinkedin } from "react-icons/fa";

const GithubIcon = FaGithub as React.ComponentType<{
  size?: number;
  "aria-hidden"?: boolean;
}>;
const LinkedinIcon = FaLinkedin as React.ComponentType<{
  size?: number;
  "aria-hidden"?: boolean;
}>;

/** Footer navigation links. Labels use translation keys. */
const NAV_LINKS = [
  { key: "header.home", fallback: "Home", id: "home" },
  { key: "header.about", fallback: "About", id: "about" },
  { key: "header.internship", fallback: "Internship", id: "internship" },
  { key: "header.nav.skills", fallback: "Skills", id: "skills" },
  { key: "header.projects", fallback: "Projects", id: "projects" },
  { key: "header.cv", fallback: "CV", id: "cv" },
  { key: "header.contact", fallback: "Contact", id: "contact" },
] as const;

/**
 * Site footer.
 * Clean logotype, short nav row, social links, and localized credit.
 */
const Footer: React.FC = () => {
  const { t } = useTranslation();
  const currentYear = new Date().getFullYear();

  /** Scroll helper respecting prefers-reduced-motion. */
  const scrollTo = (id: string) => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    document.getElementById(id)?.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  };

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Maximus Mukiza",
    url: "https://mmt-labs.be/",
    jobTitle: "SRE & DevSecOps Engineer",
    knowsAbout: [
      "Cloud Engineering",
      "DevSecOps",
      "SRE",
      "Automation",
      "Security Orchestration",
    ],
    sameAs: [
      "https://github.com/Grambot-ops",
      "https://linkedin.com/in/maximus-mukiza-1523a5297",
    ],
  };

  return (
    <footer className="py-10 md:py-12 border-t border-border-muted bg-background text-muted">
      <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top row — stacks on mobile */}
        <div className="flex flex-col gap-8 md:flex-row md:justify-between md:items-start mb-8 md:mb-10">
          {/* Brand + tagline */}
          <div>
            <p className="font-display font-bold text-xl text-foreground mb-1">
              Maximus <span className="text-primary">Mukiza</span>
            </p>
            <p className="text-sm text-muted">
              {t("footer.tagline", "SRE · DevSecOps · Cloud Automation")}
            </p>
          </div>

          {/* Footer navigation */}
          <nav aria-label={t("footer.quickLinks", "Footer navigation")}>
            <ul className="flex flex-wrap gap-x-2 gap-y-1 list-none">
              {NAV_LINKS.map((link) => (
                <li key={link.id}>
                  <button
                    type="button"
                    onClick={() => scrollTo(link.id)}
                    className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center px-2.5 text-sm text-muted hover:text-primary transition-colors rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    {t(link.key, link.fallback)}
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          {/* Social links */}
          <nav
            className="flex items-center gap-2"
            aria-label={t("footer.connect", "Social links")}
          >
            <a
              href="https://github.com/Grambot-ops"
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-muted hover:text-primary transition-colors rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              aria-label="GitHub"
            >
              <GithubIcon size={20} aria-hidden={true} />
            </a>
            <a
              href="https://linkedin.com/in/maximus-mukiza-1523a5297"
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-muted hover:text-primary transition-colors rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              aria-label="LinkedIn"
            >
              <LinkedinIcon size={20} aria-hidden={true} />
            </a>
          </nav>
        </div>

        {/* Bottom row */}
        <div className="pt-5 md:pt-6 border-t border-border-muted flex flex-col gap-2 sm:flex-row sm:justify-between sm:items-center text-xs text-muted">
          <p>
            {t("footer.copyright", {
              year: currentYear,
              defaultValue: `© ${currentYear} Maximus Mukiza. ${t("footer.rights", "All rights reserved.")}`,
            })}
          </p>
          <p>{t("footer.builtWith", "Handcrafted in Belgium 🇧🇪")}</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
