import React, { useEffect, useState } from "react";
import { LazyMotion, MotionConfig } from "framer-motion";
import { useTranslation } from "react-i18next";
import { ThemeProvider } from "./context/ThemeContext";
import ErrorBoundary from "./components/ErrorBoundary";
import Header from "./components/Header";
import Footer from "./components/Footer";
import BackToTop from "./components/BackToTop";
import ChaosBackground from "./components/ChaosBackground";
import Home from "./pages/Home";
import NotFound from "./pages/NotFound";

const loadMotionFeatures = () =>
  import("./motionFeatures").then((mod) => mod.default);

function isHomePath(pathname: string): boolean {
  const base = (import.meta.env.BASE_URL || "/").replace(/\/+$/, "");
  const normalizedPath = pathname.replace(/\/+$/, "");

  let relativePath = normalizedPath;
  if (
    base &&
    (normalizedPath === base || normalizedPath.startsWith(`${base}/`))
  ) {
    relativePath = normalizedPath.slice(base.length);
  }

  return relativePath === "" || relativePath === "/index.html";
}

interface AppProps {
  /** Path to render when there is no window (the build-time prerender). */
  initialPath?: string;
}

const App: React.FC<AppProps> = ({ initialPath = "/" }) => {
  const { i18n } = useTranslation();
  const [pathname, setPathname] = useState<string>(() =>
    typeof window !== "undefined" ? window.location.pathname : initialPath,
  );

  useEffect(() => {
    document.documentElement.lang = i18n.language;
  }, [i18n.language]);

  // index.html hides the English prerender from visitors whose language is
  // not English; reveal the page once React has rendered it in theirs.
  useEffect(() => {
    document.documentElement.classList.remove("prerender-hide");
  }, []);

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
        <LazyMotion features={loadMotionFeatures} strict>
          <MotionConfig reducedMotion="user">
            <div className="min-h-screen bg-background text-foreground selection:bg-primary/25 selection:text-foreground transition-colors duration-200 relative overflow-x-hidden flex flex-col">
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
          </MotionConfig>
        </LazyMotion>
      </ThemeProvider>
    </ErrorBoundary>
  );
};

export default App;
