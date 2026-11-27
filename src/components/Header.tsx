import React, { useState, useEffect, useCallback, useRef } from "react";
import { useTranslation } from "react-i18next";
import ThemeToggle from "./ThemeToggle";
import { FaBars, FaTimes } from "react-icons/fa";

const SECTION_IDS = [
  "home",
  "about",
  "internship",
  "skills",
  "projects",
  "cv",
  "contact",
] as const;

/**
 * Main site navigation header.
 * - Fixed, glassmorphic on scroll.
 * - Active section tracked via IntersectionObserver + MutationObserver for lazy sections.
 * - Mobile/tablet (< lg): full-height slide-over panel from the right, rendered above header.
 */
const Header: React.FC = () => {
  const { i18n, t } = useTranslation();
  const [activeSection, setActiveSection] = useState("home");
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const wasMenuOpenRef = useRef(false);

  /** Change i18n language. */
  const changeLanguage = (lng: string) => {
    i18n.changeLanguage(lng);
  };

  /** Scroll to a named section respecting prefers-reduced-motion. */
  const scrollToSection = useCallback((id: string) => {
    const element = document.getElementById(id);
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

  /** Add border + blur after user scrolls past the top fold. */
  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 10);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  /** Track the currently visible section via IntersectionObserver + MutationObserver for Suspense sections. */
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

  /** Manage Escape close, body scroll lock, and focus management for mobile drawer. */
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
    { id: "home", label: t("header.home", "Home") },
    { id: "about", label: t("header.about", "About") },
    { id: "internship", label: t("header.internship", "Internship") },
    { id: "skills", label: t("header.nav.skills", "Skills") },
    { id: "projects", label: t("header.projects", "Projects") },
    { id: "cv", label: t("header.nav.cv", t("header.cv", "CV")) },
  ];

  const isEn = i18n.language.startsWith("en");
  const isNl = i18n.language.startsWith("nl");

  return (
    <>
      {/* Skip to Content Link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:px-6 focus:py-3 focus:bg-primary focus:text-white dark:focus:text-black focus:rounded-xl focus:shadow-glow focus:font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-all"
      >
        {t("header.skipToContent", "Skip to content")}
      </a>

      {/* ── Fixed header bar ──────────────────────────────────── */}
      <header
        className={`fixed top-0 w-full z-50 transition-all duration-300 ${
          isScrolled
            ? "border-b border-border-muted bg-surface/70 backdrop-blur-md shadow-sm"
            : "bg-transparent"
        }`}
      >
        <nav
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
          aria-label={t("header.mainNav", "Main Navigation")}
        >
          <div className="flex justify-between items-center h-16">
            {/* Logo wordmark */}
            <button
              type="button"
              onClick={() => scrollToSection("home")}
              className="flex items-center gap-3 group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg py-1 pr-1 transition-all shrink-0"
              aria-label="Maximus Mukiza — Home"
            >
              {/* K8s Heartbeat Indicator */}
              <div className="relative flex h-3 w-3" aria-hidden="true">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-40" />
                <span className="relative inline-flex rounded-full h-3 w-3 bg-accent/80 shadow-[0_0_8px_rgba(0,240,255,0.5)]" />
              </div>
              <span className="font-display font-bold text-xl tracking-tight text-foreground group-hover:text-primary transition-colors">
                Maximus<span className="text-primary">.</span>
              </span>
            </button>

            {/* Mobile & Tablet hamburger (< lg avoids 768px tablet collisions/clipping) */}
            <div className="lg:hidden">
              <button
                ref={menuButtonRef}
                type="button"
                onClick={() => setIsMenuOpen((prev) => !prev)}
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-muted hover:text-foreground transition-colors rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                aria-label={
                  isMenuOpen
                    ? t("header.closeMenu", "Close menu")
                    : t("header.openMenu", "Open menu")
                }
                aria-expanded={isMenuOpen}
                aria-controls="mobile-menu"
              >
                {isMenuOpen ? (
                  <FaTimes size={20} aria-hidden="true" />
                ) : (
                  <FaBars size={20} aria-hidden="true" />
                )}
              </button>
            </div>

            {/* Desktop nav links */}
            <ul className="hidden lg:flex items-center space-x-6 xl:space-x-8 text-sm font-sans font-medium list-none">
              {navItems.map((item) => (
                <li key={item.id} className="relative">
                  <button
                    type="button"
                    onClick={() => scrollToSection(item.id)}
                    aria-current={
                      activeSection === item.id ? "page" : undefined
                    }
                    className={`transition-colors font-medium py-1 px-1 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                      activeSection === item.id
                        ? "text-primary"
                        : "text-muted hover:text-foreground"
                    }`}
                  >
                    {item.label}
                    {/* Sliding underline indicator */}
                    <span
                      className={`absolute bottom-0 left-0 h-0.5 bg-primary rounded-full transition-all duration-300 ${
                        activeSection === item.id ? "w-full" : "w-0"
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                </li>
              ))}
            </ul>

            {/* Desktop right controls */}
            <div className="hidden lg:flex items-center space-x-4 xl:space-x-5 shrink-0">
              {/* Language switcher — plain text toggle */}
              <div
                className="flex items-center gap-1 text-xs font-sans font-medium"
                role="group"
                aria-label={t("languageSwitcher.changeLanguage", "Change Language")}
              >
                <button
                  type="button"
                  onClick={() => changeLanguage("en")}
                  aria-pressed={isEn}
                  aria-label={t("header.switchToEn", "Switch to English")}
                  className={`px-2 py-1.5 rounded-md transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                    isEn
                      ? "text-primary font-semibold"
                      : "text-muted hover:text-foreground"
                  }`}
                >
                  {t("header.langEnShort", "EN")}
                </button>
                <span className="text-border-muted text-xs" aria-hidden="true">
                  ·
                </span>
                <button
                  type="button"
                  onClick={() => changeLanguage("nl")}
                  aria-pressed={isNl}
                  aria-label={t("header.switchToNl", "Switch to Dutch")}
                  className={`px-2 py-1.5 rounded-md transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                    isNl
                      ? "text-primary font-semibold"
                      : "text-muted hover:text-foreground"
                  }`}
                >
                  {t("header.langNlShort", "NL")}
                </button>
              </div>

              <ThemeToggle />

              <button
                type="button"
                onClick={() => scrollToSection("contact")}
                id="header-contact-cta"
                aria-current={activeSection === "contact" ? "page" : undefined}
                className="bg-primary text-white dark:text-black h-10 px-5 flex items-center justify-center rounded-lg font-semibold text-sm hover:bg-primary-dark transition-all shadow-sm active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                {t("header.contact", "Contact")}
              </button>
            </div>
          </div>
        </nav>
      </header>

      {/* ── Mobile & Tablet slide-over panel (rendered only when open, above header) ── */}
      {isMenuOpen && (
        <>
          {/* Backdrop above header (z-[60]) */}
          <div
            className="lg:hidden fixed inset-0 z-[60] bg-background/60 backdrop-blur-sm"
            onClick={() => setIsMenuOpen(false)}
            aria-hidden="true"
          />

          {/* Slide-over dialog above backdrop (z-[70]) */}
          <div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label={t("header.mobileNav", "Mobile Navigation")}
            className="lg:hidden fixed inset-y-0 right-0 z-[70] w-72 max-w-[85vw] bg-surface border-l border-border-muted shadow-2xl flex flex-col"
          >
            {/* Panel header */}
            <div className="shrink-0 flex items-center justify-between px-6 h-16 border-b border-border-muted">
              <span className="font-display font-bold text-lg text-foreground">
                Maximus<span className="text-primary">.</span>
              </span>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={() => setIsMenuOpen(false)}
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-muted hover:text-foreground rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                aria-label={t("header.closeMenu", "Close menu")}
              >
                <FaTimes size={18} aria-hidden="true" />
              </button>
            </div>

            {/* Scrollable nav links */}
            <ul className="flex-1 overflow-y-auto flex flex-col py-4 px-3 gap-1 list-none">
              {navItems.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setIsMenuOpen(false);
                      scrollToSection(item.id);
                    }}
                    aria-current={
                      activeSection === item.id ? "page" : undefined
                    }
                    className={`w-full min-h-[44px] text-left px-4 py-3 text-sm font-sans font-medium transition-all rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                      activeSection === item.id
                        ? "text-primary bg-primary/10"
                        : "text-muted hover:text-foreground hover:bg-surface-raised"
                    }`}
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>

            {/* Bottom controls (flex shrink-0 so short screens never overlap nav) */}
            <div className="shrink-0 px-6 py-5 border-t border-border-muted space-y-4 bg-surface">
              <div className="flex items-center justify-between">
                <span className="text-xs font-sans text-muted uppercase tracking-wider">
                  {t("header.language", "Language")}
                </span>
                <div
                  className="flex gap-1"
                  role="group"
                  aria-label={t(
                    "languageSwitcher.changeLanguage",
                    "Change Language",
                  )}
                >
                  {(["en", "nl"] as const).map((lng) => {
                    const active = i18n.language.startsWith(lng);
                    return (
                      <button
                        key={lng}
                        type="button"
                        onClick={() => changeLanguage(lng)}
                        aria-pressed={active}
                        aria-label={
                          lng === "en"
                            ? t("header.switchToEn", "Switch to English")
                            : t("header.switchToNl", "Switch to Dutch")
                        }
                        className={`min-h-[44px] min-w-[44px] px-3 py-2 text-xs rounded-md transition-all font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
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
                <span className="text-xs font-sans text-muted uppercase tracking-wider">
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
                className="w-full min-h-[44px] py-3 bg-primary text-white dark:text-black text-center rounded-lg font-sans font-semibold text-sm shadow-sm hover:bg-primary-dark transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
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
