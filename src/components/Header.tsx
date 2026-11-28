import React, { useState, useEffect, useCallback, useRef } from "react";
import { useTranslation } from "react-i18next";
import ThemeToggle from "./ThemeToggle";
import BrandLogo from "./BrandLogo";
import { FaBars, FaTimes } from "react-icons/fa";

const SECTION_IDS = [
  "home",
  "vanroey",
  "about",
  "skills",
  "projects",
  "cv",
  "contact",
] as const;

const BarsIcon = FaBars as React.ComponentType<{
  size?: number;
  "aria-hidden"?: boolean;
}>;
const TimesIcon = FaTimes as React.ComponentType<{
  size?: number;
  "aria-hidden"?: boolean;
}>;

/**
 * Main site navigation header.
 * - Ultra-clean 1px architectural hairline sticky bar.
 * - Active section tracked via IntersectionObserver + MutationObserver for lazy sections.
 * - Mobile/tablet (< lg): conditionally mounted slide-over drawer at z-[70] above header (z-50).
 */
const Header: React.FC = () => {
  const { i18n, t } = useTranslation();
  const [activeSection, setActiveSection] = useState<string>("home");
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const wasMenuOpenRef = useRef(false);

  const changeLanguage = (lng: "en" | "nl") => {
    i18n.changeLanguage(lng);
  };

  /** Scroll to a named section respecting prefers-reduced-motion. */
  const scrollToSection = useCallback((id: string) => {
    const element =
      document.getElementById(id) ??
      (id === "vanroey" ? document.getElementById("internship") : null);
    if (element) {
      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      element.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
      setActiveSection(id);
    }
  }, []);

  /** Add hairline border + backdrop blur once scrolled past the top. */
  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 10);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  /** Track the currently visible section via IntersectionObserver + MutationObserver for lazy sections. */
  useEffect(() => {
    const observedElements = new Set<string>();

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.target.id) {
            setActiveSection(entry.target.id);
          }
        });
      },
      {
        rootMargin: "-40% 0px -55% 0px",
        threshold: 0,
      },
    );

    const observeAvailableSections = () => {
      SECTION_IDS.forEach((id) => {
        if (observedElements.has(id)) return;
        const element = document.getElementById(id);
        if (element) {
          intersectionObserver.observe(element);
          observedElements.add(id);
        }
      });

      return observedElements.size === SECTION_IDS.length;
    };

    const allFoundInitially = observeAvailableSections();

    let mutationObserver: MutationObserver | null = null;
    if (!allFoundInitially) {
      mutationObserver = new MutationObserver(() => {
        if (observeAvailableSections() && mutationObserver) {
          mutationObserver.disconnect();
          mutationObserver = null;
        }
      });

      const root = document.getElementById("main-content") ?? document.body;
      mutationObserver.observe(root, { childList: true, subtree: true });
    }

    return () => {
      intersectionObserver.disconnect();
      mutationObserver?.disconnect();
    };
  }, []);

  /** Manage Escape close, body scroll lock, and focus restoration for mobile drawer. */
  useEffect(() => {
    if (isMenuOpen) {
      wasMenuOpenRef.current = true;
      const previousOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      closeButtonRef.current?.focus();

      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Escape") {
          setIsMenuOpen(false);
        }
      };

      document.addEventListener("keydown", handleKeyDown);
      return () => {
        document.body.style.overflow = previousOverflow;
        document.removeEventListener("keydown", handleKeyDown);
      };
    }

    if (wasMenuOpenRef.current) {
      wasMenuOpenRef.current = false;
      menuButtonRef.current?.focus();
    }
  }, [isMenuOpen]);

  const navItems = [
    { id: "home", label: t("nav.home", "Home") },
    { id: "vanroey", label: t("nav.vanroey", "VanRoey") },
    { id: "about", label: t("nav.about", "About") },
    { id: "skills", label: t("nav.skills", "Stack") },
    { id: "projects", label: t("nav.projects", "Projects") },
    { id: "cv", label: t("nav.cv", "Credentials") },
  ] as const;

  const isEn = i18n.language.startsWith("en");
  const isNl = i18n.language.startsWith("nl");

  return (
    <>
      {/* Skip to Content Link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:px-5 focus:py-3 focus:bg-primary focus:text-white dark:focus:text-black focus:rounded-md focus:font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        {t("header.skipToContent", "Skip to content")}
      </a>

      {/* Fixed 1px hairline header bar */}
      <header
        className={`fixed top-0 inset-x-0 z-50 transition-colors duration-300 border-b ${
          isScrolled
            ? "bg-background/80 backdrop-blur-md border-[var(--border-subtle,var(--border-muted))]"
            : "bg-transparent border-transparent"
        }`}
      >
        <nav
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
          aria-label={t("header.mainNav", "Main Navigation")}
        >
          <div className="flex items-center justify-between h-16">
            {/* Brand Lockup */}
            <button
              type="button"
              onClick={() => scrollToSection("home")}
              className="min-h-[44px] inline-flex items-center gap-2.5 group cursor-pointer rounded-md pr-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary shrink-0"
              aria-label="Maximus Mukiza — Home"
            >
              <BrandLogo
                size={28}
                className="transition-transform duration-200 group-hover:scale-[1.04]"
              />
              <span className="font-display font-bold text-lg tracking-tight text-foreground group-hover:text-primary transition-colors">
                Maximus<span className="text-primary">.</span>
              </span>
            </button>

            {/* Mobile & Tablet menu button (< lg) */}
            <div className="lg:hidden flex items-center gap-1">
              <button
                ref={menuButtonRef}
                type="button"
                onClick={() => setIsMenuOpen((prev) => !prev)}
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-muted hover:text-foreground transition-colors rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                aria-label={
                  isMenuOpen
                    ? t("header.closeMenu", "Close menu")
                    : t("header.openMenu", "Open menu")
                }
                aria-expanded={isMenuOpen}
                aria-controls="mobile-menu"
              >
                {isMenuOpen ? (
                  <TimesIcon size={18} aria-hidden={true} />
                ) : (
                  <BarsIcon size={18} aria-hidden={true} />
                )}
              </button>
            </div>

            {/* Desktop navigation links */}
            <ul className="hidden lg:flex items-center gap-1 xl:gap-2 text-sm font-sans font-medium list-none">
              {navItems.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <li key={item.id} className="relative">
                    <button
                      type="button"
                      onClick={() => scrollToSection(item.id)}
                      aria-current={isActive ? "page" : undefined}
                      className={`relative min-h-[44px] px-3 inline-flex items-center transition-colors rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                        isActive
                          ? "text-foreground font-medium"
                          : "text-muted hover:text-foreground"
                      }`}
                    >
                      {item.label}
                      <span
                        className={`absolute bottom-2 left-3 right-3 h-px bg-primary transition-opacity duration-200 ${
                          isActive ? "opacity-100" : "opacity-0"
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  </li>
                );
              })}
            </ul>

            {/* Desktop right controls */}
            <div className="hidden lg:flex items-center gap-3 shrink-0">
              <div
                className="inline-flex items-center border border-[var(--border-subtle,var(--border-muted))] rounded-md p-0.5 bg-surface/60"
                role="group"
                aria-label={t("header.language", "Language")}
              >
                <button
                  type="button"
                  onClick={() => changeLanguage("en")}
                  aria-pressed={isEn}
                  aria-label={`EN — ${t("header.switchToEn", "Switch to English")}`}
                  className={`min-h-[34px] px-2.5 text-xs font-mono tracking-wider rounded transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                    isEn
                      ? "bg-surface-raised text-foreground font-semibold"
                      : "text-muted hover:text-foreground"
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => changeLanguage("nl")}
                  aria-pressed={isNl}
                  aria-label={`NL — ${t("header.switchToNl", "Switch to Dutch")}`}
                  className={`min-h-[34px] px-2.5 text-xs font-mono tracking-wider rounded transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                    isNl
                      ? "bg-surface-raised text-foreground font-semibold"
                      : "text-muted hover:text-foreground"
                  }`}
                >
                  NL
                </button>
              </div>

              <ThemeToggle />

              <button
                type="button"
                onClick={() => scrollToSection("contact")}
                id="header-contact-cta"
                aria-current={activeSection === "contact" ? "page" : undefined}
                className="min-h-[40px] px-4 inline-flex items-center justify-center rounded-md bg-primary text-white dark:text-black text-sm font-medium hover:bg-primary-dark transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                {t("nav.contact", "Contact")}
              </button>
            </div>
          </div>
        </nav>
      </header>

      {/* Mobile & Tablet slide-over drawer (conditionally mounted above header at z-[70]) */}
      {isMenuOpen && (
        <>
          <div
            className="lg:hidden fixed inset-0 z-[60] bg-background/70 backdrop-blur-sm"
            onClick={() => setIsMenuOpen(false)}
            aria-hidden="true"
          />

          <div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label={t("header.mobileNav", "Mobile Navigation")}
            className="lg:hidden fixed inset-y-0 right-0 z-[70] w-72 max-w-[85vw] bg-surface border-l border-[var(--border-subtle,var(--border-muted))] flex flex-col"
          >
            <div className="shrink-0 flex items-center justify-between px-5 h-16 border-b border-[var(--border-subtle,var(--border-muted))]">
              <span className="inline-flex items-center gap-2.5 font-display font-bold text-lg tracking-tight text-foreground">
                <BrandLogo size={26} />
                <span>
                  Maximus<span className="text-primary">.</span>
                </span>
              </span>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={() => setIsMenuOpen(false)}
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-muted hover:text-foreground rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                aria-label={t("header.closeMenu", "Close menu")}
              >
                <TimesIcon size={18} aria-hidden={true} />
              </button>
            </div>

            <ul className="flex-1 overflow-y-auto flex flex-col py-4 px-3 gap-1 list-none">
              {navItems.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setIsMenuOpen(false);
                        scrollToSection(item.id);
                      }}
                      aria-current={isActive ? "page" : undefined}
                      className={`w-full min-h-[44px] text-left px-4 py-2.5 text-sm font-sans font-medium transition-colors rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                        isActive
                          ? "text-primary bg-surface-raised border border-[var(--border-subtle,var(--border-muted))]"
                          : "text-muted hover:text-foreground hover:bg-surface-raised/60"
                      }`}
                    >
                      {item.label}
                    </button>
                  </li>
                );
              })}
            </ul>

            <div className="shrink-0 px-5 py-5 border-t border-[var(--border-subtle,var(--border-muted))] space-y-4 bg-surface">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-muted uppercase tracking-wider">
                  {t("header.language", "Language")}
                </span>
                <div
                  className="flex gap-1"
                  role="group"
                  aria-label={t("header.language", "Language")}
                >
                  {(["en", "nl"] as const).map((lng) => {
                    const active = i18n.language.startsWith(lng);
                    return (
                      <button
                        key={lng}
                        type="button"
                        onClick={() => changeLanguage(lng)}
                        aria-pressed={active}
                        aria-label={`${lng.toUpperCase()} — ${
                          lng === "en"
                            ? t("header.switchToEn", "Switch to English")
                            : t("header.switchToNl", "Switch to Dutch")
                        }`}
                        className={`min-h-[44px] min-w-[44px] px-3 text-xs font-mono rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                          active
                            ? "bg-primary text-white dark:text-black font-semibold"
                            : "text-muted hover:text-foreground hover:bg-surface-raised"
                        }`}
                      >
                        {lng.toUpperCase()}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-muted uppercase tracking-wider">
                  {t("header.theme", "Theme")}
                </span>
                <ThemeToggle />
              </div>

              <button
                type="button"
                onClick={() => {
                  setIsMenuOpen(false);
                  scrollToSection("contact");
                }}
                className="w-full min-h-[44px] py-2.5 bg-primary text-white dark:text-black text-center rounded-md font-sans font-medium text-sm hover:bg-primary-dark transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                {t("header.getInTouch", "Get in Touch")}
              </button>
            </div>
          </div>
        </>
      )}
    </>
  );
};

export default Header;
