import React, { useEffect } from "react";
import { useTranslation } from "react-i18next";

const NotFound: React.FC = () => {
  const { t } = useTranslation();
  const baseUrl = import.meta.env.BASE_URL || "/";

  const code = t("notFound.code", "404");
  const title = t("notFound.title", t("notFound.heading", "Page Not Found"));
  const description = t(
    "notFound.description",
    t(
      "notFound.message",
      "The route you requested does not exist or has moved.",
    ),
  );
  const backLabel = t("notFound.backHome", t("notFound.goHome", "Back to Home"));

  const pageTitle = t("notFound.pageTitle", title);
  // Set the tab title directly: index.html owns the head tags, and adding a
  // second <title> would not replace the first.
  useEffect(() => {
    const previous = document.title;
    document.title = pageTitle;
    return () => {
      document.title = previous;
    };
  }, [pageTitle]);

  return (
    <>
      <section className="flex items-center justify-center min-h-[75vh] px-6 py-24 bg-transparent">
        <div className="glass-card rounded-xl p-10 sm:p-12 max-w-lg w-full text-center">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-primary tabular-nums mb-3">
            HTTP {code} // ROUTE_NOT_FOUND
          </p>
          <h1 className="text-6xl sm:text-7xl font-display font-bold text-foreground tabular-nums mb-4">
            {code}
          </h1>
          <h2 className="text-xl sm:text-2xl font-display font-semibold text-foreground mb-3">
            {title}
          </h2>
          <p className="text-sm sm:text-base text-muted leading-relaxed max-w-md mx-auto">
            {description}
          </p>
          <a
            href={baseUrl}
            className="mt-8 inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-2.5 bg-primary text-white dark:text-black font-medium text-sm rounded-md hover:bg-primary-dark dark:hover:opacity-90 transition-colors focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background outline-none"
          >
            <span
              className="material-symbols-outlined text-[18px] leading-none"
              aria-hidden="true"
            >
              arrow_back
            </span>
            <span>{backLabel}</span>
          </a>
        </div>
      </section>
    </>
  );
};

export default NotFound;
