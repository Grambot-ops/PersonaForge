import React, { Suspense, lazy } from "react";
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
  return (
    <div className="home-page bg-transparent">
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
