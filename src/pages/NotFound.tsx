import React from "react";
import { Helmet } from "react-helmet-async";
import { useTranslation } from "react-i18next";

const NotFound: React.FC = () => {
  const { t } = useTranslation();
  const baseUrl = import.meta.env.BASE_URL || "/";

  return (
    <>
      <Helmet>
        <title>{t("notFound.pageTitle", "Page Not Found")}</title>
      </Helmet>
      <section className="flex items-center justify-center min-h-[75vh] px-6 py-24 bg-transparent">
        <div className="glass-card rounded-xl p-10 max-w-lg w-full text-center">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-primary mb-3">
            HTTP_404 // ROUTE_NOT_FOUND
          </p>
          <h1 className="text-6xl font-display font-bold text-primary mb-4">
            404
          </h1>
          <h2 className="text-2xl font-display font-bold text-foreground mb-4">
            {t("notFound.heading", "404 - Page Not Found")}
          </h2>
          <p className="mt-4 text-base text-muted font-mono">
            {t(
              "notFound.message",
              "Sorry, the page you are looking for does not exist.",
            )}
          </p>
          <a
            href={baseUrl}
            className="mt-8 inline-flex items-center justify-center min-h-[44px] px-8 py-3 bg-primary text-white dark:text-black font-bold font-mono text-xs uppercase tracking-widest rounded-sm hover:opacity-90 transition-opacity focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background outline-none"
          >
            {t("notFound.goHome", "Go Back Home")}
          </a>
        </div>
      </section>
    </>
  );
};

export default NotFound;
