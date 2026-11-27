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

const NAV_LINKS = [
  { key: "nav.home", fallback: "Home", id: "home" },
  { key: "nav.vanroey", fallback: "VanRoey", id: "vanroey" },
  { key: "nav.about", fallback: "About", id: "about" },
  { key: "nav.skills", fallback: "Stack", id: "skills" },
  { key: "nav.projects", fallback: "Projects", id: "projects" },
  { key: "nav.cv", fallback: "Credentials", id: "cv" },
  { key: "nav.contact", fallback: "Contact", id: "contact" },
] as const;

/**
 * Hairline site footer with updated JSON-LD Person schema synced to Maximus's Nov 2026 profile.
 */
const Footer: React.FC = () => {
  const { t } = useTranslation();
  const currentYear = new Date().getFullYear();

  const scrollTo = (id: string) => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const element =
      document.getElementById(id) ??
      (id === "vanroey" ? document.getElementById("internship") : null);
    element?.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  };

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Maximus Mukiza",
    url: "https://mmt-labs.be/",
    jobTitle: "DevSecOps & AI Infrastructure Engineer",
    worksFor: {
      "@type": "Organization",
      name: "VanRoey",
    },
    alumniOf: [
      {
        "@type": "CollegeOrUniversity",
        name: "University West",
      },
      {
        "@type": "CollegeOrUniversity",
        name: "Thomas More University of Applied Sciences",
      },
    ],
    address: {
      "@type": "PostalAddress",
      addressLocality: "Vorselaar",
      addressRegion: "Flemish Region",
      addressCountry: "BE",
    },
    knowsAbout: [
      "DevSecOps",
      "AI Infrastructure",
      "vLLM",
      "Microsoft Azure",
      "OpenTofu",
      "Terragrunt",
      "SOAR",
      "Cybersecurity",
    ],
    sameAs: [
      "https://github.com/Grambot-ops",
      "https://www.linkedin.com/in/maximus-mukiza/",
    ],
  };

  return (
    <footer className="py-12 border-t border-[var(--border-subtle,var(--border-muted))] bg-background text-muted">
      <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 lg:flex-row lg:justify-between lg:items-start mb-10">
          {/* Brand + role + location */}
          <div className="max-w-md">
            <p className="font-display font-bold text-lg tracking-tight text-foreground">
              Maximus Mukiza<span className="text-primary">.</span>
            </p>
            <p className="mt-1.5 text-sm text-muted leading-relaxed">
              {t(
                "footer.roleLine",
                "DevSecOps & AI Infrastructure Engineer @ VanRoey · MSc Cybersecurity @ University West",
              )}
            </p>
            <p className="mt-1 font-mono text-xs text-muted/80">
              {t("about.locationValue", "Vorselaar, Belgium")}
            </p>
          </div>

          {/* Navigation */}
          <nav aria-label={t("footer.quickLinks", "Footer navigation")}>
            <ul className="flex flex-wrap gap-x-1 gap-y-1 list-none">
              {NAV_LINKS.map((link) => (
                <li key={link.id}>
                  <button
                    type="button"
                    onClick={() => scrollTo(link.id)}
                    className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center px-2.5 text-sm text-muted hover:text-foreground transition-colors rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    {t(link.key, link.fallback)}
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          {/* Social links */}
          <nav
            className="flex items-center gap-1"
            aria-label={t("footer.connect", "Social links")}
          >
            <a
              href="https://github.com/Grambot-ops"
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-muted hover:text-primary transition-colors rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              aria-label="GitHub"
            >
              <GithubIcon size={18} aria-hidden={true} />
            </a>
            <a
              href="https://www.linkedin.com/in/maximus-mukiza/"
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-muted hover:text-primary transition-colors rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              aria-label="LinkedIn"
            >
              <LinkedinIcon size={18} aria-hidden={true} />
            </a>
          </nav>
        </div>

        {/* Bottom hairline bar */}
        <div className="pt-6 border-t border-[var(--border-subtle,var(--border-muted))] flex flex-col gap-2 sm:flex-row sm:justify-between sm:items-center text-xs font-mono text-muted">
          <p>
            {t("footer.copyright", {
              year: currentYear,
              defaultValue: `© ${currentYear} Maximus Mukiza. ${t("footer.rights", "All rights reserved.")}`,
            })}
          </p>
          <p>{t("footer.builtWith", "Engineered in Belgium")}</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
