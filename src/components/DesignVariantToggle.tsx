import React, { useEffect, useState } from "react";

/**
 * Local design preview panel for A/B-comparing options. Only rendered in
 * local development (`bun run dev`) or when the URL has `?ab`, so visitors
 * never see it. Each option group writes a data attribute on <html> that the
 * relevant component reads; the choice is remembered in localStorage.
 */
export function isDesignPreviewEnabled(): boolean {
  if (import.meta.env.DEV) return true;
  if (typeof window === "undefined") return false;
  return new URLSearchParams(window.location.search).has("ab");
}

interface OptionGroup {
  label: string;
  attr: string; // html data-* attribute name (without "data-")
  options: { value: string; label: string }[];
}

const GROUPS: OptionGroup[] = [
  {
    label: "Butterfly",
    attr: "chaos",
    options: [
      { value: "hero", label: "Hero" },
      { value: "grow", label: "Grow" },
      { value: "growrest", label: "Grow + rest" },
      { value: "morph", label: "Morph" },
    ],
  },
  {
    label: "Logo",
    attr: "logo",
    options: [
      { value: "wings", label: "Wings" },
      { value: "diverge", label: "Diverge" },
      { value: "grit", label: "Grit" },
      { value: "butterfly", label: "Butterfly" },
      { value: "mdot", label: "m." },
    ],
  },
];

const storageKey = (attr: string) => `design-preview-${attr}`;

const DesignVariantToggle: React.FC = () => {
  const [enabled, setEnabled] = useState(false);
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(GROUPS.map((g) => [g.attr, g.options[0].value])),
  );

  useEffect(() => {
    if (!isDesignPreviewEnabled()) return;
    setEnabled(true);
    const restored: Record<string, string> = {};
    for (const g of GROUPS) {
      try {
        const v = localStorage.getItem(storageKey(g.attr));
        if (v && g.options.some((o) => o.value === v)) restored[g.attr] = v;
      } catch {
        // storage unavailable: keep defaults
      }
    }
    setValues((prev) => ({ ...prev, ...restored }));
  }, []);

  useEffect(() => {
    if (!enabled) return;
    for (const [attr, value] of Object.entries(values)) {
      document.documentElement.dataset[attr] = value;
      try {
        localStorage.setItem(storageKey(attr), value);
      } catch {
        // ignore
      }
    }
  }, [enabled, values]);

  if (!enabled) return null;

  return (
    <div
      role="region"
      aria-label="Design preview"
      className="fixed bottom-5 left-5 z-[200] flex flex-col gap-1.5 p-2 rounded-xl bg-surface/90 backdrop-blur-md border border-[var(--border-muted)] shadow-lg font-mono text-xs"
    >
      {GROUPS.map((g) => (
        <div
          key={g.attr}
          role="group"
          aria-label={g.label}
          className="flex items-center gap-1"
        >
          <span className="w-[72px] px-1 text-muted select-none">
            {g.label}
          </span>
          {g.options.map((o) => (
            <button
              key={o.value}
              type="button"
              onClick={() => setValues((v) => ({ ...v, [g.attr]: o.value }))}
              aria-pressed={values[g.attr] === o.value}
              className={`min-h-[30px] px-3 rounded-full font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                values[g.attr] === o.value
                  ? "bg-primary text-white dark:text-black"
                  : "text-foreground hover:bg-surface-raised"
              }`}
            >
              {o.label}
            </button>
          ))}
        </div>
      ))}
    </div>
  );
};

export default DesignVariantToggle;
