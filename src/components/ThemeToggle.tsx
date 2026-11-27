import React from "react";
import { useTranslation } from "react-i18next";
import { useTheme } from "../context/ThemeContext";

const ThemeToggle: React.FC = () => {
  const { t } = useTranslation();
  const { isDarkMode, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      aria-label={
        isDarkMode
          ? t("themeToggle.switchToLight", "Switch to light mode")
          : t("themeToggle.switchToDark", "Switch to dark mode")
      }
      aria-pressed={isDarkMode}
      className="min-h-[44px] min-w-[44px] rounded-md border border-border-subtle bg-surface text-foreground hover:border-border-muted hover:bg-surface-raised hover:text-primary transition-colors flex items-center justify-center group focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background outline-none cursor-pointer"
      onClick={toggleTheme}
    >
      <span
        className="material-symbols-outlined text-[18px] leading-none transition-transform duration-300 group-hover:scale-105"
        aria-hidden="true"
      >
        {isDarkMode ? "light_mode" : "dark_mode"}
      </span>
    </button>
  );
};

export default ThemeToggle;
