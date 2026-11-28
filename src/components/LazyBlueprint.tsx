import React, { Suspense, lazy, useEffect, useRef, useState } from "react";
import type { ComponentProps } from "react";

// React Flow (~58 KB gzip) lives in its own chunk and is only fetched when a
// diagram is actually about to be shown.
const ReactFlowBlueprint = lazy(() => import("./ReactFlowBlueprint"));

type BlueprintProps = ComponentProps<typeof ReactFlowBlueprint>;

const Spinner: React.FC = () => (
  <div
    className="absolute inset-0 flex items-center justify-center"
    aria-hidden="true"
  >
    <div className="w-7 h-7 border-2 border-border-subtle border-t-primary rounded-full animate-spin" />
  </div>
);

/**
 * Lazy React Flow diagram. Previews (`preview`) additionally wait until they
 * are within 900px (about one screen) of the viewport before mounting, so off-screen cards don't
 * add thousands of DOM nodes and main-thread work to the initial page load.
 */
const LazyBlueprint: React.FC<BlueprintProps> = (props) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(!props.preview);

  useEffect(() => {
    if (visible) return;
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "900px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [visible]);

  return (
    <div ref={containerRef} className="w-full h-full relative">
      {visible && (
        <Suspense fallback={props.preview ? null : <Spinner />}>
          <ReactFlowBlueprint {...props} />
        </Suspense>
      )}
    </div>
  );
};

export default LazyBlueprint;
