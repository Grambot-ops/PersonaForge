import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";

const BackToTop: React.FC = () => {
  const { t } = useTranslation();
  const [isVisible, setIsVisible] = useState(false);

  const scrollToTop = () => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  };

  useEffect(() => {
    const toggleVisibility = () => {
      setIsVisible(window.scrollY > 300);
    };

    toggleVisibility();
    window.addEventListener("scroll", toggleVisibility, { passive: true });
    return () => window.removeEventListener("scroll", toggleVisibility);
  }, []);

  if (!isVisible) return null;

  return (
    <button
      type="button"
      className="fixed bottom-6 right-6 min-h-[44px] min-w-[44px] bg-surface-raised border border-border-muted shadow-lg text-foreground rounded-sm flex items-center justify-center hover:bg-primary hover:text-white dark:hover:text-black transition-all z-30 animate-fadeIn focus-visible:ring-2 focus-visible:ring-primary outline-none"
      onClick={scrollToTop}
      aria-label={t("backToTop.label", "Back to top")}
    >
      <span className="material-symbols-outlined text-sm" aria-hidden="true">
        keyboard_arrow_up
      </span>
    </button>
  );
};

export default BackToTop;
