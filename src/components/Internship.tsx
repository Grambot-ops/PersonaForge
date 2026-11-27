import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import ReactFlowBlueprint from "./ReactFlowBlueprint";
import { getDiagram } from "../data/diagrams";

type PillarId = "aiTriage" | "azureIac" | "shiftLeft" | "soarPipeline";

interface PillarConfig {
  id: PillarId;
  index: string;
  stack: string[];
}

const PILLARS: PillarConfig[] = [
  {
    id: "aiTriage",
    index: "01",
    stack: [
      "vLLM",
      "NVIDIA DGX Spark",
      "NVFP4 / FP8",
      "Speculative Decoding",
      "Majority Voting",
      "Structured Outputs",
      "RAG",
      "Eval Harness",
    ],
  },
  {
    id: "azureIac",
    index: "02",
    stack: [
      "Microsoft Azure",
      "OpenTofu",
      "Terragrunt",
      "Azure Container Apps",
      "Key Vault",
      "Entra ID",
      "OIDC Workload Identity",
      "Secret Rotation",
    ],
  },
  {
    id: "shiftLeft",
    index: "03",
    stack: [
      "GitHub Actions",
      "Trivy",
      "Checkov",
      "Gitleaks",
      "pip-audit",
      "Dependency Pinning",
      "SSO Hardening",
      "Scoped API Tokens",
    ],
  },
  {
    id: "soarPipeline",
    index: "04",
    stack: [
      "SentinelOne Singularity",
      "Python",
      "Django",
      "RabbitMQ",
      "Redis / Valkey",
      "PostgreSQL",
      "Docker",
      "Autotask PSA",
      "Microsoft Teams",
    ],
  },
];

/**
 * VanRoey Production Platform showcase (`<section id="vanroey">`).
 * Filename remains `Internship.tsx` for seamless Home.tsx integration.
 * Showcases Maximus Mukiza's ongoing DevSecOps & AI Infrastructure work at VanRoey:
 * 4 interactive production pillars + interactive ReactFlow architecture blueprint.
 */
const Internship: React.FC = () => {
  const { t } = useTranslation();
  const [activePillar, setActivePillar] = useState<PillarId>("aiTriage");
  const [isDiagramExpanded, setIsDiagramExpanded] = useState(false);

  const tabRefs = useRef<Partial<Record<PillarId, HTMLButtonElement | null>>>(
    {},
  );
  const modalRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);

  const openDiagramModal = () => {
    triggerRef.current = document.activeElement as HTMLElement | null;
    setIsDiagramExpanded(true);
  };

  const closeDiagramModal = () => {
    setIsDiagramExpanded(false);
  };

  // Accessible keyboard navigation for tablist (ArrowLeft, ArrowRight, Home, End)
  const handleTabKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    currentIndex: number,
  ) => {
    let nextIndex: number | null = null;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      nextIndex = (currentIndex + 1) % PILLARS.length;
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      nextIndex = (currentIndex - 1 + PILLARS.length) % PILLARS.length;
    } else if (e.key === "Home") {
      nextIndex = 0;
    } else if (e.key === "End") {
      nextIndex = PILLARS.length - 1;
    }

    if (nextIndex !== null) {
      e.preventDefault();
      const nextPillar = PILLARS[nextIndex].id;
      setActivePillar(nextPillar);
      tabRefs.current[nextPillar]?.focus();
    }
  };

  // Manage Escape key, body scroll lock, focus trap, and focus restoration
  useEffect(() => {
    if (!isDiagramExpanded) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 0);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setIsDiagramExpanded(false);
        return;
      }
      if (e.key === "Tab" && modalRef.current) {
        const focusables = modalRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = prevOverflow;
      triggerRef.current?.focus();
    };
  }, [isDiagramExpanded]);

  const currentPillar =
    PILLARS.find((p) => p.id === activePillar) ?? PILLARS[0];
  const diagram = getDiagram(100, false);

  return (
    <section
      id="vanroey"
      aria-labelledby="vanroey-heading"
      className="py-20 md:py-28 bg-transparent relative border-t border-[var(--border-subtle,var(--border-muted))]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Editorial Section Header */}
        <div className="max-w-3xl mb-12 md:mb-16">
          <p className="inline-flex items-center gap-2.5 font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-primary mb-4">
            <span
              className="w-1.5 h-1.5 rounded-full bg-accent shrink-0"
              aria-hidden="true"
            />
            {t(
              "vanroey.eyebrow",
              "PRODUCTION SYSTEMS // VANROEY · FEB 2026 – PRESENT · TURNHOUT, BELGIUM (HYBRID)",
            )}
          </p>
          <h2
            id="vanroey-heading"
            className="text-3xl sm:text-4xl lg:text-5xl font-display font-bold tracking-tight text-foreground leading-[1.08] mb-5"
          >
            {t(
              "vanroey.heading",
              "SOC Automation & Self-Hosted AI Infrastructure",
            )}
          </h2>
          <p className="text-muted text-base sm:text-lg leading-relaxed max-w-[64ch]">
            {t(
              "vanroey.summary",
              "Building and running the automation platform behind VanRoey's Security Operations Center: from the SOAR pipeline enriching SentinelOne alerts, to the 4-repo Azure IaC platform it runs on, to a self-hosted vLLM stack on NVIDIA DGX Spark that helps triage alerts.",
            )}
          </p>
        </div>

        {/* Hairline 4-Pillar Interactive Container */}
        <div className="bg-surface border border-[var(--border-subtle,var(--border-muted))] rounded-xl overflow-hidden">
          {/* 1px Hairline Tab Bar */}
          <div
            role="tablist"
            aria-label={t(
              "vanroey.pillarsLabel",
              "VanRoey Production Platform Pillars",
            )}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-b border-[var(--border-subtle,var(--border-muted))] divide-y sm:divide-y-0 sm:divide-x divide-[var(--border-subtle,var(--border-muted))]"
          >
            {PILLARS.map((pillar, idx) => {
              const isSelected = activePillar === pillar.id;
              return (
                <button
                  key={pillar.id}
                  ref={(el) => {
                    tabRefs.current[pillar.id] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`vanroey-tab-${pillar.id}`}
                  aria-selected={isSelected}
                  aria-controls={`vanroey-panel-${pillar.id}`}
                  tabIndex={isSelected ? 0 : -1}
                  onClick={() => setActivePillar(pillar.id)}
                  onKeyDown={(e) => handleTabKeyDown(e, idx)}
                  className={`relative text-left px-5 py-4 min-h-[68px] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary ${
                    isSelected
                      ? "bg-surface-raised/70 text-foreground"
                      : "bg-transparent text-muted hover:text-foreground hover:bg-surface-raised/35"
                  }`}
                >
                  <span
                    className={`block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] tabular-nums mb-1 ${
                      isSelected ? "text-primary" : "text-muted"
                    }`}
                  >
                    {pillar.index} ·{" "}
                    {t(`vanroey.pillars.${pillar.id}.tabMeta`)}
                  </span>
                  <span className="block font-display text-sm font-semibold leading-snug text-foreground">
                    {t(`vanroey.pillars.${pillar.id}.tabTitle`)}
                  </span>
                  {isSelected && (
                    <span
                      className="absolute bottom-0 left-0 right-0 h-[2px] bg-primary"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Active Pillar ADR Panel */}
          <div
            role="tabpanel"
            id={`vanroey-panel-${currentPillar.id}`}
            aria-labelledby={`vanroey-tab-${currentPillar.id}`}
            className="p-6 sm:p-8 lg:p-10"
          >
            {/* Pillar Title & Lead */}
            <div className="flex flex-col md:flex-row md:items-baseline justify-between gap-3 pb-7 border-b border-[var(--border-subtle,var(--border-muted))]">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-primary tabular-nums mb-2">
                  {t("vanroey.pillarIndex", {
                    index: currentPillar.index,
                    total: "04",
                    defaultValue: `PILLAR ${currentPillar.index} / 04`,
                  })}
                </p>
                <h3 className="text-xl sm:text-2xl font-display font-bold text-foreground tracking-tight">
                  {t(`vanroey.pillars.${currentPillar.id}.title`)}
                </h3>
              </div>
              <span className="font-mono text-xs text-muted">
                {t(`vanroey.pillars.${currentPillar.id}.scope`)}
              </span>
            </div>

            {/* Structured ADR 3-Column Hairline Breakdown */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-0 pt-7 lg:divide-x divide-[var(--border-subtle,var(--border-muted))]">
              {/* Architecture */}
              <div className="lg:col-span-5 lg:pr-8 space-y-2.5">
                <h4 className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">
                  {t("vanroey.architectureLabel", "Architecture")}
                </h4>
                <p className="text-sm sm:text-[15px] text-muted leading-relaxed">
                  {t(`vanroey.pillars.${currentPillar.id}.architecture`)}
                </p>
              </div>

              {/* Security & Reliability */}
              <div className="lg:col-span-4 lg:px-8 space-y-2.5">
                <h4 className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">
                  {t("vanroey.securityLabel", "Security & Reliability")}
                </h4>
                <p className="text-sm sm:text-[15px] text-muted leading-relaxed">
                  {t(`vanroey.pillars.${currentPillar.id}.security`)}
                </p>
              </div>

              {/* Stack */}
              <div className="lg:col-span-3 lg:pl-8 space-y-3">
                <h4 className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">
                  {t("vanroey.stackLabel", "Stack")}
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {currentPillar.stack.map((tech) => (
                    <span
                      key={tech}
                      className="px-2.5 py-1 rounded-md bg-background border border-[var(--border-subtle,var(--border-muted))] font-mono text-[11px] text-foreground/90"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* System Architecture Blueprint Preview Strip */}
          <div className="border-t border-[var(--border-subtle,var(--border-muted))] bg-background/60 p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-muted mb-1">
                  {t(
                    "vanroey.blueprintEyebrow",
                    "SYSTEM ARCHITECTURE BLUEPRINT // 4-PILLAR TOPOLOGY",
                  )}
                </p>
                <h3 className="text-base sm:text-lg font-display font-bold text-foreground flex items-center gap-2">
                  <span
                    className="material-symbols-outlined text-primary text-lg"
                    aria-hidden="true"
                  >
                    hub
                  </span>
                  {t(
                    "vanroey.architectureTitle",
                    "VanRoey SOC SOAR, vLLM & Azure IaC Architecture",
                  )}
                </h3>
              </div>

              <button
                type="button"
                onClick={openDiagramModal}
                className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-surface border border-[var(--border-subtle,var(--border-muted))] text-foreground font-mono text-xs font-semibold hover:border-primary/60 hover:text-primary transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <span
                  className="material-symbols-outlined text-base text-primary"
                  aria-hidden="true"
                >
                  zoom_in
                </span>
                {t("vanroey.inspectArchitecture", "Inspect Architecture")}
              </button>
            </div>

            {/* Interactive Preview Container */}
            <div className="group/flow relative w-full h-[320px] sm:h-[370px] bg-background border border-[var(--border-subtle,var(--border-muted))] rounded-lg overflow-hidden transition-colors hover:border-primary/45">
              <div className="w-full h-full pointer-events-none select-none opacity-95 group-hover/flow:opacity-100 transition-opacity">
                <ReactFlowBlueprint
                  nodes={diagram.nodes}
                  edges={diagram.edges}
                  preview={true}
                  diagramId={100}
                />
              </div>

              {/* Semantic overlay trigger button */}
              <button
                type="button"
                onClick={openDiagramModal}
                aria-label={`${t("vanroey.inspectArchitecture", "Inspect Architecture")} — ${t("vanroey.architectureTitle", "VanRoey SOC SOAR, vLLM & Azure IaC Architecture")}`}
                className="absolute inset-0 w-full h-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary rounded-lg"
              >
                {/* Hover / focus overlay */}
                <span className="absolute inset-0 bg-background/55 opacity-0 group-hover/flow:opacity-100 group-focus-within/flow:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2 backdrop-blur-[1px]">
                  <span className="px-4 py-2.5 bg-primary text-white dark:text-black text-xs font-mono font-semibold rounded-lg flex items-center gap-2">
                    <span
                      className="material-symbols-outlined text-base"
                      aria-hidden="true"
                    >
                      zoom_in
                    </span>
                    {t("vanroey.inspectArchitecture", "Inspect Architecture")}
                  </span>
                  <span className="text-[11px] font-mono text-foreground">
                    {t(
                      "vanroey.clickToInteract",
                      "Click or tap to pan & zoom full architecture",
                    )}
                  </span>
                </span>

                {/* Always-visible mobile / touch cue */}
                <span className="absolute bottom-3 right-3 px-3 py-1.5 rounded-md bg-surface/95 border border-[var(--border-subtle,var(--border-muted))] text-foreground text-[11px] font-mono font-medium flex items-center gap-1.5 group-hover/flow:opacity-0 transition-opacity">
                  <span
                    className="material-symbols-outlined text-sm text-primary"
                    aria-hidden="true"
                  >
                    zoom_in
                  </span>
                  {t("vanroey.tapToInspect", "Tap to inspect diagram")}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Lightbox Modal for VanRoey Production Architecture Diagram */}
      <AnimatePresence>
        {isDiagramExpanded && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-background/95 backdrop-blur-md p-4 md:p-8"
            onClick={closeDiagramModal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="vanroey-diagram-modal-title"
          >
            <motion.div
              ref={modalRef}
              initial={{ opacity: 0, scale: 0.97, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 10 }}
              transition={{ duration: 0.2 }}
              className="relative w-full max-w-[95vw] h-[85vh] bg-background border border-[var(--border-subtle,var(--border-muted))] rounded-xl flex flex-col p-5 md:p-6"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-center justify-between gap-4 mb-5">
                <div className="min-w-0">
                  <h3
                    id="vanroey-diagram-modal-title"
                    className="text-foreground font-display font-bold text-lg md:text-xl mb-1 truncate"
                  >
                    {t(
                      "vanroey.architectureTitle",
                      "VanRoey SOC SOAR, vLLM & Azure IaC Architecture",
                    )}
                  </h3>
                  <p className="text-[11px] font-mono text-muted uppercase tracking-wider">
                    {t(
                      "vanroey.modalSubtitle",
                      "Interactive System Architecture Blueprint",
                    )}
                  </p>
                </div>
                <button
                  ref={closeButtonRef}
                  type="button"
                  className="flex items-center gap-2 text-muted hover:text-foreground hover:border-primary/50 transition-colors bg-surface border border-[var(--border-subtle,var(--border-muted))] px-4 py-2 min-h-[44px] rounded-lg cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  onClick={closeDiagramModal}
                >
                  <span
                    className="material-symbols-outlined text-base"
                    aria-hidden="true"
                  >
                    close
                  </span>
                  <span className="text-sm font-medium">
                    {t("vanroey.closeModal", "Close")}
                  </span>
                </button>
              </div>

              {/* Diagram */}
              <div className="flex-1 w-full bg-surface border border-[var(--border-subtle,var(--border-muted))] rounded-lg relative overflow-hidden select-none">
                <ReactFlowBlueprint
                  nodes={diagram.nodes}
                  edges={diagram.edges}
                  preview={false}
                  diagramId={100}
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

export default Internship;
