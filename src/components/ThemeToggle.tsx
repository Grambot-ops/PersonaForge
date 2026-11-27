import React from "react";
import { FaSun, FaMoon } from "react-icons/fa";
import { useTranslation } from "react-i18next";
import { useTheme } from "../context/ThemeContext";

const SunIcon = FaSun as React.ComponentType<{
  size?: number;
  className?: string;
  "aria-hidden"?: boolean;
}>;
const MoonIcon = FaMoon as React.ComponentType<{
  size?: number;
  className?: string;
  "aria-hidden"?: boolean;
}>;

const ThemeToggle: React.FC = () => {
  const { t } = useTranslation();
  const { isDarkMode, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      aria-label={
        isDarkMode
          ? t("themeToggle.switchToLight", "Switch to Light Mode")
          : t("themeToggle.switchToDark", "Switch to Dark Mode")
      }
      aria-pressed={isDarkMode}
      className="p-2 border border-primary/20 bg-primary/5 text-primary hover:bg-primary/20 transition-all rounded-sm flex items-center justify-center group min-h-[44px] min-w-[44px] shadow-[0_0_10px_rgba(191,148,255,0.15)] active:scale-95 focus-visible:ring-2 focus-visible:ring-primary outline-none"
      onClick={toggleTheme}
    >
      {isDarkMode ? (
        <SunIcon
          size={14}
          aria-hidden={true}
          className="group-hover:rotate-180 transition-transform duration-700 ease-in-out"
        />
      ) : (
        <MoonIcon
          size={14}
          aria-hidden={true}
          className="group-hover:-rotate-12 transition-transform duration-500 ease-in-out"
        />
      )}
    </button>
  );
};

export default ThemeToggle;
