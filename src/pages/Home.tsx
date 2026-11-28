import React, { Suspense, lazy } from "react";
import { Helmet } from "react-helmet-async";
import { useTranslation } from "react-i18next";
import Hero from "../components/Hero";
import Internship from "../components/Internship";
import About from "./About";
import Skills from "../components/Skills";

// Lazy load heavy downstream sections (e.g. ReactFlow blueprints in Projects)
const Projects = lazy(() => import("./Projects"));
const CV = lazy(() => import("./CV"));
const Contact = lazy(() => import("./Contact"));

const SectionLoader: React.FC = () => (
  <div
    className="py-24 flex items-center justify-center"
    role="status"
    aria-label="Loading section"
  >
    <div className="w-7 h-7 border-2 border-border-subtle border-t-primary rounded-full animate-spin" />
  </div>
);

const Home: React.FC = () => {
  const { t, i18n } = useTranslation();
  const isNl = i18n.language.startsWith("nl");
  const pageTitle = t(
    "home.pageTitle",
    "Maximus Mukiza — DevSecOps & AI Infrastructure Engineer",
  );
  const pageDescription = t(
    "home.pageDescription",
    "DevSecOps & AI Infrastructure Engineer at VanRoey & MSc Cybersecurity student at University West. Azure OpenTofu, GitHub Actions supply-chain security, self-hosted vLLM on NVIDIA DGX Spark, and SOC SOAR.",
  );

  return (
    <div className="home-page bg-transparent">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDescription} />
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={pageDescription} />
        <meta property="og:locale" content={isNl ? "nl_BE" : "en_US"} />
        <meta name="twitter:title" content={pageTitle} />
        <meta name="twitter:description" content={pageDescription} />
      </Helmet>

      <Hero />

      <Internship />

      <About />

      <Skills />

      <Suspense fallback={<SectionLoader />}>
        <Projects />
      </Suspense>

      <Suspense fallback={<SectionLoader />}>
        <CV />
      </Suspense>

      <Suspense fallback={<SectionLoader />}>
        <Contact />
      </Suspense>
    </div>
  );
};

export default Home;
