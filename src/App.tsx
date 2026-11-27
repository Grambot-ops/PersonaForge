import React, { useEffect, useState } from "react";
import { Helmet, HelmetProvider } from "react-helmet-async";
import { MotionConfig } from "framer-motion";
import { useTranslation } from "react-i18next";
import { ThemeProvider } from "./context/ThemeContext";
import ErrorBoundary from "./components/ErrorBoundary";
import Header from "./components/Header";
import Footer from "./components/Footer";
import BackToTop from "./components/BackToTop";
import ChaosBackground from "./components/ChaosBackground";
import Home from "./pages/Home";
import NotFound from "./pages/NotFound";

function isHomePath(pathname: string): boolean {
  const base = (import.meta.env.BASE_URL || "/").replace(/\/+$/, "");
  const normalizedPath = pathname.replace(/\/+$/, "");

  let relativePath = normalizedPath;
  if (base && (normalizedPath === base || normalizedPath.startsWith(`${base}/`))) {
    relativePath = normalizedPath.slice(base.length);
  }

  return relativePath === "" || relativePath === "/index.html";
}

const App: React.FC = () => {
  const { t, i18n } = useTranslation();
  const [pathname, setPathname] = useState<string>(() =>
    typeof window !== "undefined" ? window.location.pathname : "/",
  );

  useEffect(() => {
    document.documentElement.lang = i18n.language;
  }, [i18n.language]);

  useEffect(() => {
    const handlePopState = () => {
      setPathname(window.location.pathname);
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const showHome = isHomePath(pathname);

  return (
    <ErrorBoundary>
      <ThemeProvider>
        <MotionConfig reducedMotion="user">
          <HelmetProvider>
            <Helmet
              defaultTitle={t("app.defaultTitle")}
              titleTemplate={`%s - ${t("app.defaultTitle")}`}
            >
              <html lang={i18n.language} />
              <meta name="description" content={t("app.metaDescription")} />
              <meta name="keywords" content={t("app.metaKeywords")} />
              <meta property="og:title" content={t("app.ogTitle")} />
              <meta
                property="og:description"
                content={t("app.ogDescription")}
              />
              <meta property="twitter:title" content={t("app.ogTitle")} />
              <meta
                property="twitter:description"
                content={t("app.ogDescription")}
              />
            </Helmet>
            <div className="min-h-screen bg-background text-foreground selection:bg-primary selection:text-black transition-colors duration-300 relative overflow-x-hidden flex flex-col">
              <div className="fixed inset-0 z-0 pointer-events-none">
                <ChaosBackground />
              </div>
              <div className="flex flex-col min-h-screen relative z-10">
                <Header />
                <main
                  className="flex-grow focus:outline-none"
                  id="main-content"
                  tabIndex={-1}
                >
                  {showHome ? <Home /> : <NotFound />}
                </main>
                <BackToTop />
                <Footer />
              </div>
            </div>
          </HelmetProvider>
        </MotionConfig>
      </ThemeProvider>
    </ErrorBoundary>
  );
};

export default App;
