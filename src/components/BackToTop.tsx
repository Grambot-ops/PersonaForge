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
      setIsVisible(window.scrollY > 360);
    };

    toggleVisibility();
    window.addEventListener("scroll", toggleVisibility, { passive: true });
    return () => window.removeEventListener("scroll", toggleVisibility);
  }, []);

  if (!isVisible) return null;

  return (
    <button
      type="button"
      className="fixed bottom-6 right-6 z-30 min-h-[44px] min-w-[44px] rounded-md border border-border-subtle bg-surface/90 backdrop-blur-md text-foreground shadow-card hover:border-border-muted hover:bg-surface-raised hover:text-primary transition-colors flex items-center justify-center animate-fadeIn focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background outline-none cursor-pointer"
      onClick={scrollToTop}
      aria-label={t("footer.backToTop", t("backToTop.label", "Back to top"))}
    >
      <span
        className="material-symbols-outlined text-[18px] leading-none"
        aria-hidden="true"
      >
        arrow_upward
      </span>
    </button>
  );
};

export default BackToTop;
