import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { FaFileAlt, FaFileCode, FaFileSignature } from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";
import ReactFlowBlueprint from "./ReactFlowBlueprint";
import { getDiagram } from "../data/diagrams";

type PhaseId = "phase1" | "phase2" | "phase3" | "phase4";

const PHASE_IDS: PhaseId[] = ["phase1", "phase2", "phase3", "phase4"];

/**
 * Internship section.
 * Features: Structured project plan overview, tabbed phase realization breakdown,
 * interactive architecture diagram modal, and mandatory document links.
 */
const Internship: React.FC = () => {
  const { t } = useTranslation();
  const publicUrl = import.meta.env.BASE_URL;
  const [isDiagramExpanded, setIsDiagramExpanded] = useState(false);
  const [activePhase, setActivePhase] = useState<PhaseId>("phase1");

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

  const projectSteps = [
    {
      num: 1,
      label: t("internship.timeline.step1"),
      detail: t("internship.timeline.step1Desc"),
    },
    {
      num: 2,
      label: t("internship.timeline.step2"),
      detail: t("internship.timeline.step2Desc"),
    },
    {
      num: 3,
      label: t("internship.timeline.step3"),
      detail: t("internship.timeline.step3Desc"),
    },
    {
      num: 4,
      label: t("internship.timeline.step4"),
      detail: t("internship.timeline.step4Desc"),
    },
    {
      num: 5,
      label: t("internship.timeline.step5"),
      detail: t("internship.timeline.step5Desc"),
    },
  ];

  const documents = [
    {
      title: t("internship.projectPlan"),
      description: t(
        "internship.projectPlanDesc",
        "Objectives, business case, 13-week sprint planning, risk analysis, and RACI matrix.",
      ),
      icon: <FaFileAlt className="text-lg" aria-hidden="true" />,
      url: encodeURI(`${publicUrl}documents/Project-Plan_V3.pdf`),
      meta: t("internship.pdfMetaPlan", "PDF · 16p"),
    },
    {
      title: t("internship.thesis"),
      description: t(
        "internship.thesisDesc",
        "Full realization thesis — TI platform evaluation, S1 Hyperautomation workflows, Rewst pivot, Python microservice architecture, and UAT outcomes.",
      ),
      icon: <FaFileCode className="text-lg" aria-hidden="true" />,
      url: encodeURI(`${publicUrl}documents/SentinelOne Hyperautomation.pdf`),
      meta: t("internship.pdfMetaThesis", "PDF · 77p"),
    },
    {
      title: t("internship.reflection"),
      description: t(
        "internship.reflectionDesc",
        "Personal learning outcomes, growth, and critical reflection on the internship experience.",
      ),
      icon: <FaFileSignature className="text-lg" aria-hidden="true" />,
      url: encodeURI(`${publicUrl}documents/Maximus reflectie.pdf`),
      meta: t("internship.pdfMetaReflection", "PDF · 4p"),
    },
  ];

  const sections = [
    {
      id: "context",
      icon: "business",
      title: t("projects.context"),
      content: t("internship.context"),
    },
    {
      id: "objectives",
      icon: "target",
      title: t("internship.objectivesTitle", "Objectives"),
      content: t("internship.objectives"),
    },
    {
      id: "businessCase",
      icon: "trending_up",
      title: t("internship.businessCaseTitle", "Business Case"),
      content: t("internship.businessCase"),
    },
    {
      id: "methodology",
      icon: "account_tree",
      title: t("internship.methodologyTitle", "Methodology & Reporting"),
      content: t("internship.methodology"),
    },
  ];

  const diagram = getDiagram(100, false);

  return (
    <section
      className="py-16 md:py-24 bg-transparent relative border-t border-border"
      id="internship"
      aria-labelledby="internship-heading"
    >
      {/* Background accent */}
      <div
        className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[800px] h-[300px] bg-primary/[0.02] rounded-full blur-[120px] pointer-events-none"
        aria-hidden="true"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section header */}
        <div className="mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-primary/10 border border-primary/20 text-primary text-[10px] font-mono font-bold uppercase tracking-widest mb-5">
            <span
              className="w-1.5 h-1.5 bg-primary animate-pulse motion-reduce:animate-none"
              aria-hidden="true"
            />
            {t("internship.badge", "OPERATION: VANROEY_SOC_AUTOMATION // 2026")}
          </div>
          <h2
            id="internship-heading"
            className="text-3xl md:text-4xl lg:text-5xl font-mono tracking-tighter text-foreground mb-4 uppercase"
          >
            {t("internship.heading", "Professional Internship")}
          </h2>
          <p className="text-muted text-lg max-w-3xl leading-relaxed font-mono">
            {t(
              "internship.subheading",
              "A 13-week R&D journey through SentinelOne Hyperautomation, MISP threat intelligence integration, and a final pivot to a production Python microservice pipeline.",
            )}
          </p>
        </div>

        {/* Project Journey Steps */}
        <div className="mb-14">
          <h3 className="text-[10px] font-mono font-bold text-muted uppercase tracking-[0.2em] mb-8 flex items-center gap-3">
            <span className="w-8 h-[1px] bg-primary/30" aria-hidden="true" />
            {t("internship.projectEvolution", "Execution Timeline")}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {projectSteps.map((step) => (
              <div
                key={step.num}
                className="bg-surface border border-border p-5 flex flex-col gap-3 hover:border-primary/40 transition-all group relative overflow-hidden rounded-xl shadow-sm"
              >
                <div
                  className="absolute top-0 right-0 w-8 h-8 opacity-[0.05] pointer-events-none font-mono text-4xl font-bold italic"
                  aria-hidden="true"
                >
                  {step.num}
                </div>
                <div className="w-6 h-6 bg-primary/10 border border-primary/20 text-primary text-[10px] font-mono font-bold flex items-center justify-center group-hover:bg-primary group-hover:text-white dark:group-hover:text-black transition-colors">
                  {step.num.toString().padStart(2, "0")}
                </div>
                <p className="text-foreground font-bold font-mono text-xs uppercase tracking-tight">
                  {step.label}
                </p>
                <p className="text-muted text-[11px] leading-relaxed font-mono">
                  {step.detail}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
          {/* Left: Structured Synopsis */}
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-surface border border-border p-8 md:p-10 relative overflow-hidden rounded-2xl shadow-sm">
              <div
                className="absolute top-0 right-0 w-32 h-32 bg-primary/5 pointer-events-none"
                aria-hidden="true"
              />
              <div
                className="absolute bottom-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-primary/20 to-transparent"
                aria-hidden="true"
              />

              <h3 className="text-xl font-mono font-bold text-foreground mb-10 uppercase tracking-tighter flex items-center gap-3">
                <span className="text-primary" aria-hidden="true">
                  {">"}
                </span>{" "}
                {t(
                  "internship.title",
                  "Automating SOC Incident Triage — VanRoey (Dynamate)",
                )}
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-10">
                {sections.map((section) => (
                  <div key={section.id} className="space-y-3 font-mono">
                    <h4 className="text-foreground font-bold text-[10px] uppercase tracking-widest flex items-center gap-2">
                      <span
                        className="material-symbols-outlined text-primary text-sm"
                        aria-hidden="true"
                      >
                        {section.icon}
                      </span>
                      {section.title}
                    </h4>
                    <p className="text-muted text-xs leading-relaxed">
                      {section.content}
                    </p>
                  </div>
                ))}
              </div>

              {/* Concise Tabbed Realization Breakdown (Progressive Disclosure) */}
              <div className="mt-12 pt-10 border-t border-border-muted">
                <h4 className="text-xs font-semibold text-muted uppercase tracking-wider mb-5 flex items-center gap-2">
                  <span className="w-4 h-px bg-primary" aria-hidden="true" />
                  {t("internship.synopsisTitle", "Technical Realization Breakdown")}
                </h4>

                <div
                  role="tablist"
                  aria-label={t(
                    "internship.synopsisTitle",
                    "Technical Realization Breakdown",
                  )}
                  className="flex flex-wrap gap-2 mb-5"
                >
                  {PHASE_IDS.map((phaseId) => {
                    const isSelected = activePhase === phaseId;
                    return (
                      <button
                        key={phaseId}
                        type="button"
                        role="tab"
                        id={`internship-tab-${phaseId}`}
                        aria-selected={isSelected}
                        aria-controls={`internship-panel-${phaseId}`}
                        onClick={() => setActivePhase(phaseId)}
                        className={`px-3.5 py-2 min-h-[40px] rounded-xl font-mono text-[11px] font-bold transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                          isSelected
                            ? "bg-primary text-white dark:text-black shadow-glow"
                            : "bg-surface-raised border border-border-muted text-muted hover:text-foreground hover:border-primary/40"
                        }`}
                      >
                        {t(`internship.phases.${phaseId}Tab`)}
                      </button>
                    );
                  })}
                </div>

                <div
                  role="tabpanel"
                  id={`internship-panel-${activePhase}`}
                  aria-labelledby={`internship-tab-${activePhase}`}
                  className="p-5 rounded-xl bg-background/60 border border-border-muted space-y-2.5"
                >
                  <p className="text-foreground font-mono font-bold text-xs uppercase tracking-wide">
                    {t(`internship.phases.${activePhase}Title`)}
                  </p>
                  <p className="text-muted text-sm leading-relaxed">
                    {t(`internship.phases.${activePhase}Body`)}
                  </p>
                </div>

                {/* Tech Tags */}
                <div className="flex flex-wrap gap-2 mt-8">
                  {[
                    "SentinelOne",
                    "Python",
                    "FastAPI",
                    "RabbitMQ",
                    "Redis",
                    "Docker",
                    "MISP",
                    "GraphQL",
                    "HAProxy",
                    "MS Teams",
                  ].map((tag) => (
                    <span
                      key={tag}
                      className="px-3 py-1 rounded-lg bg-surface-raised border border-border-muted text-muted text-[10px] font-bold uppercase tracking-wider"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Visual Architecture */}
            <div className="bg-background rounded-3xl border border-border-muted p-8 shadow-sm">
              <h3 className="text-foreground font-semibold text-sm mb-8 flex items-center gap-2">
                <span
                  className="material-symbols-outlined text-primary"
                  aria-hidden="true"
                >
                  hub
                </span>
                {t("internship.architectureTitle")}
              </h3>
              <div className="group/flow relative w-full h-[350px] bg-surface/50 border border-border-muted rounded-2xl overflow-hidden shadow-inner transition-colors hover:border-primary/40">
                <div className="w-full h-full pointer-events-none select-none opacity-90 group-hover/flow:opacity-100 transition-opacity">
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
                  aria-label={`${t("internship.inspectArchitecture", "Inspect Architecture")} — ${t("internship.architectureTitle")}`}
                  className="absolute inset-0 w-full h-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary rounded-2xl"
                >
                  {/* Hover / Focus overlay for pointer & keyboard users */}
                  <span className="absolute inset-0 bg-black/40 opacity-0 group-hover/flow:opacity-100 group-focus-within/flow:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2 backdrop-blur-[1px]">
                    <span className="px-4 py-2 bg-primary text-white dark:text-black text-xs font-bold rounded-xl shadow-glow flex items-center gap-2">
                      <span
                        className="material-symbols-outlined text-base"
                        aria-hidden="true"
                      >
                        zoom_in
                      </span>
                      {t("internship.inspectArchitecture", "Inspect Architecture")}
                    </span>
                    <span className="text-[10px] font-mono text-white/90">
                      {t(
                        "internship.clickToInteract",
                        "Click or tap to inspect in full screen",
                      )}
                    </span>
                  </span>

                  {/* Always-visible subtle mobile/touch cue */}
                  <span className="absolute bottom-3 right-3 px-3 py-1.5 rounded-lg bg-surface/90 backdrop-blur-md border border-primary/30 text-foreground text-[11px] font-mono font-semibold flex items-center gap-1.5 shadow-sm group-hover/flow:opacity-0 transition-opacity">
                    <span
                      className="material-symbols-outlined text-sm text-primary"
                      aria-hidden="true"
                    >
                      zoom_in
                    </span>
                    {t("internship.tapToInspect", "Tap to inspect diagram")}
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Documents & Metrics */}
          <div className="lg:col-span-4 space-y-6">
            {/* Mandatory Documents */}
            <div className="bg-background rounded-3xl border border-border-muted p-8 shadow-sm">
              <h3 className="text-foreground font-bold text-sm mb-6 flex items-center gap-2">
                <span
                  className="material-symbols-outlined text-primary"
                  aria-hidden="true"
                >
                  folder_zip
                </span>
                {t("internship.documentsTitle")}
              </h3>
              <div className="space-y-4">
                {documents.map((doc) => (
                  <a
                    key={doc.url}
                    href={doc.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${doc.title} (${doc.meta}) — ${t("internship.downloadAria", "Open document in new tab")}`}
                    className="flex items-start gap-4 p-4 rounded-2xl border border-border-muted hover:border-primary/40 hover:bg-primary/5 transition-all group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    <div className="w-11 h-11 flex items-center justify-center bg-primary/10 border border-primary/20 rounded-xl text-primary group-hover:bg-primary group-hover:text-white dark:group-hover:text-black transition-all flex-shrink-0">
                      {doc.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <p className="font-bold text-sm text-foreground truncate">
                          {doc.title}
                        </p>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-surface-raised border border-border-muted text-[10px] font-mono font-semibold text-primary flex-shrink-0">
                          {doc.meta}
                          <span
                            className="material-symbols-outlined text-xs"
                            aria-hidden="true"
                          >
                            open_in_new
                          </span>
                        </span>
                      </div>
                      <p className="text-[11px] text-muted leading-snug">
                        {doc.description}
                      </p>
                    </div>
                  </a>
                ))}
              </div>
            </div>

            {/* Results / Business Impact */}
            <div className="bg-primary/5 rounded-3xl border border-primary/20 p-8 shadow-sm">
              <h3 className="text-foreground font-bold text-sm mb-6">
                {t("internship.keyResults")}
              </h3>
              <div className="space-y-6">
                {[
                  {
                    metric: "< 30s",
                    label: t("internship.result1", "Automated triage time"),
                    sub: t("internship.result1Sub", "Previously minutes"),
                  },
                  {
                    metric: "€ 0",
                    label: t("internship.result2", "SOAR licensing cost"),
                    sub: t("internship.result2Sub", "Rewst replaced by Python"),
                  },
                  {
                    metric: "100%",
                    label: t("internship.result3", "IoC Coverage"),
                    sub: t("internship.result3Sub", "MISP + CCB + CIRCL feeds"),
                  },
                ].map((item) => (
                  <div key={item.label} className="flex flex-col gap-1">
                    <div className="flex items-end justify-between">
                      <span className="text-muted text-xs font-medium">
                        {item.label}
                      </span>
                      <span className="text-primary font-display font-bold text-xl">
                        {item.metric}
                      </span>
                    </div>
                    <div
                      className="h-1.5 bg-border-muted rounded-full overflow-hidden"
                      aria-hidden="true"
                    >
                      <div className="h-full bg-primary w-full opacity-30" />
                    </div>
                    <span className="text-[10px] text-muted italic">
                      {item.sub}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Lightbox Modal for Internship Diagram */}
      <AnimatePresence>
        {isDiagramExpanded && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-background/95 backdrop-blur-md p-4 md:p-10"
            onClick={closeDiagramModal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="internship-diagram-modal-title"
          >
            <motion.div
              ref={modalRef}
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ type: "spring", damping: 28, stiffness: 260 }}
              className="relative w-full max-w-[95vw] h-[85vh] bg-background border border-border rounded-2xl flex flex-col p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-center justify-between gap-4 mb-6">
                <div>
                  <h3
                    id="internship-diagram-modal-title"
                    className="text-foreground font-display font-bold text-lg mb-1"
                  >
                    {t("internship.architectureTitle")}
                  </h3>
                  <p className="text-[10px] font-mono text-muted uppercase tracking-wider">
                    {t(
                      "internship.modalSubtitle",
                      "Interactive System Architecture Blueprint",
                    )}
                  </p>
                </div>
                <button
                  ref={closeButtonRef}
                  type="button"
                  className="flex items-center gap-2 text-muted hover:text-primary transition-all bg-surface border border-border-muted px-4 py-2 min-h-[44px] rounded-xl cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  onClick={closeDiagramModal}
                >
                  <span
                    className="material-symbols-outlined text-base"
                    aria-hidden="true"
                  >
                    close
                  </span>
                  <span className="text-sm font-semibold">
                    {t("internship.closeModal", "Close")}
                  </span>
                </button>
              </div>

              {/* Diagram */}
              <div className="flex-1 w-full bg-surface border border-border rounded-xl relative overflow-hidden select-none">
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
