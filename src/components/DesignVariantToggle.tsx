import React, { useEffect, useState } from "react";

type Variant = "a" | "b";
const STORAGE_KEY = "design-variant";

/**
 * A/B design preview switch. Only rendered in local development
 * (`bun run dev`) or when the URL has `?ab`, so visitors never see it.
 * Sets <html data-variant="a|b">; variant B's styles key off that attribute.
 */
export function isDesignPreviewEnabled(): boolean {
  if (import.meta.env.DEV) return true;
  if (typeof window === "undefined") return false;
  return new URLSearchParams(window.location.search).has("ab");
}

const DesignVariantToggle: React.FC = () => {
  const [enabled, setEnabled] = useState(false);
  const [variant, setVariant] = useState<Variant>("a");

  useEffect(() => {
    if (!isDesignPreviewEnabled()) return;
    setEnabled(true);
    try {
      if (localStorage.getItem(STORAGE_KEY) === "b") setVariant("b");
    } catch {
      // storage unavailable: start on A
    }
  }, []);

  useEffect(() => {
    if (!enabled) return;
    document.documentElement.dataset.variant = variant;
    try {
      localStorage.setItem(STORAGE_KEY, variant);
    } catch {
      // ignore
    }
  }, [enabled, variant]);

  if (!enabled) return null;

  return (
    <div
      role="group"
      aria-label="Design preview"
      className="fixed bottom-5 left-5 z-[200] flex items-center gap-1 p-1 rounded-full bg-surface/90 backdrop-blur-md border border-[var(--border-muted)] shadow-lg font-mono text-xs"
    >
      <span className="px-2 text-muted select-none">Design</span>
      {(["a", "b"] as const).map((v) => (
        <button
          key={v}
          type="button"
          onClick={() => setVariant(v)}
          aria-pressed={variant === v}
          className={`min-w-[36px] min-h-[32px] px-3 rounded-full font-semibold uppercase transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
            variant === v
              ? "bg-primary text-white dark:text-black"
              : "text-foreground hover:bg-surface-raised"
          }`}
        >
          {v}
        </button>
      ))}
    </div>
  );
};

export default DesignVariantToggle;
