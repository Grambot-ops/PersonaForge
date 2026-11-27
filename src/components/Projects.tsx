import React, { useState, useEffect, useCallback, useRef } from "react";
import { useTranslation } from "react-i18next";
import { FaGithub } from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";
import { Project } from "../types";
import projectDataImport from "../data/projects.json";
import ReactFlowBlueprint from "./ReactFlowBlueprint";
import { getDiagram } from "../data/diagrams";

interface ProjectWithMeta extends Project {
  isTeamProject?: boolean;
  teamRole?: string;
  personalContribution?: string;
}

const projectData: ProjectWithMeta[] = projectDataImport;

/** Tag a project's categories from its content. */
const PROJECT_TAGS: Record<number, string[]> = {
  7: ["SRE", "Cloud", "GitOps / IaC", "Security"],
  6: ["SRE", "Cloud", "GitOps / IaC"],
  2: ["SRE", "Cloud", "Security", "GitOps / IaC"],
  8: ["SRE", "Cloud", "Security", "Automation"],
  5: ["Automation", "AI / MLOps"],
  3: ["SRE", "Cloud", "GitOps / IaC"],
  1: ["Security", "Automation"],
};

/** Filter tabs shown above the project grid. */
const FILTER_TABS = [
  "All",
  "SRE",
  "Cloud",
  "Security",
  "GitOps / IaC",
  "Automation",
] as const;
type FilterTab = (typeof FILTER_TABS)[number];

/** Explicit i18n key map for filter tabs. */
const FILTER_TAB_KEYS: Record<FilterTab, string> = {
  All: "projects.all",
  SRE: "projects.sre",
  Cloud: "projects.cloud",
  Security: "projects.security",
  "GitOps / IaC": "projects.gitops",
  Automation: "projects.automation",
};

/** Localize a project category/filter tag pill via FILTER_TAB_KEYS when mapped. */
const localizeTag = (
  tag: string,
  t: ReturnType<typeof useTranslation>["t"],
): string => {
  const key = FILTER_TAB_KEYS[tag as FilterTab];
  return key ? t(key, tag) : tag;
};

type ModalTab = "caseStudy" | "video" | "diagram" | "image";

interface ProjectModalData {
  project: ProjectWithMeta;
  title: string;
  image?: string;
  defaultTab: ModalTab;
}

/**
 * Projects section.
 * Features: filter tabs, featured first project card, responsive bento grid,
 * and a multi-tab Case Study + Architecture / Preview / Video lightbox modal.
 */
const Projects: React.FC = () => {
  const { t } = useTranslation();
  const publicUrl = import.meta.env.BASE_URL;
  const [activeFilter, setActiveFilter] = useState<FilterTab>("All");
  const [modalData, setModalData] = useState<ProjectModalData | null>(null);
  const [activeModalTab, setActiveModalTab] = useState<ModalTab>("caseStudy");

  const modalRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);

  const openModal = useCallback((data: ProjectModalData) => {
    triggerRef.current = document.activeElement as HTMLElement | null;
    setActiveModalTab(data.defaultTab);
    setModalData(data);
  }, []);

  const closeModal = useCallback(() => {
    setModalData(null);
  }, []);

  /** Manage Escape key, body scroll lock, focus trap, and focus restoration. */
  useEffect(() => {
    if (!modalData) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 0);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setModalData(null);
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
  }, [modalData]);

  /** Returns true if this project matches the active filter. */
  const matchesFilter = useCallback(
    (project: ProjectWithMeta): boolean => {
      if (activeFilter === "All") return true;
      return (PROJECT_TAGS[project.id] ?? []).includes(activeFilter);
    },
    [activeFilter],
  );

  const filtered = projectData.filter(matchesFilter);

  const modalSubtitle =
    activeModalTab === "caseStudy"
      ? t(
          "projects.modalSubtitleCaseStudy",
          "Context, Realizations & Personal Learnings",
        )
      : activeModalTab === "diagram"
        ? t(
            "projects.modalSubtitleDiagram",
            "Interactive System Architecture Blueprint",
          )
        : activeModalTab === "video"
          ? t("projects.modalSubtitleVideo", "Project Showcase Video")
          : t("projects.modalSubtitleMockup", "Project Preview");

  return (
    <section
      className="py-20 md:py-32 bg-background relative overflow-hidden"
      id="projects"
      aria-labelledby="projects-heading"
    >
      {/* Decorative background mesh */}
      <div
        className="absolute top-1/4 -left-1/4 w-[1000px] h-[1000px] bg-primary/[0.03] rounded-full blur-[160px] pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute bottom-1/4 -right-1/4 w-[800px] h-[800px] bg-primary/[0.02] rounded-full blur-[140px] pointer-events-none"
        aria-hidden="true"
      />

      {/* ── Case Study & Media Lightbox modal ──────────────────── */}
      <AnimatePresence>
        {modalData && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-background/95 backdrop-blur-md p-4 md:p-10"
            onClick={closeModal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
          >
            <motion.div
              ref={modalRef}
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ type: "spring", damping: 28, stiffness: 260 }}
              className={`relative ${
                activeModalTab === "diagram" ? "max-w-[95vw]" : "max-w-5xl"
              } w-full max-h-[90vh] flex flex-col bg-background border border-border rounded-2xl p-5 md:p-6 shadow-2xl`}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header area */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5 flex-shrink-0">
                <div className="min-w-0">
                  <h2
                    id="project-modal-title"
                    className="text-foreground font-display font-bold text-lg md:text-xl mb-1"
                  >
                    {modalData.title}
                  </h2>
                  <p className="text-[10px] font-mono text-muted uppercase tracking-wider">
                    {modalSubtitle}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {/* Accessible Modal Tabs */}
                  <div
                    role="tablist"
                    aria-label={modalData.title}
                    className="flex flex-wrap p-1 bg-surface-raised border border-border-muted rounded-xl"
                  >
                    <button
                      type="button"
                      role="tab"
                      id="project-tab-caseStudy"
                      aria-selected={activeModalTab === "caseStudy"}
                      aria-controls="project-panel-caseStudy"
                      className={`px-3.5 py-2 min-h-[40px] text-xs font-bold rounded-lg transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                        activeModalTab === "caseStudy"
                          ? "bg-primary text-white dark:text-black shadow-glow"
                          : "text-muted hover:text-foreground"
                      }`}
                      onClick={() => setActiveModalTab("caseStudy")}
                    >
                      {t("projects.tabCaseStudy", "Case Study")}
                    </button>
                    {modalData.project.videoUrl && (
                      <button
                        type="button"
                        role="tab"
                        id="project-tab-video"
                        aria-selected={activeModalTab === "video"}
                        aria-controls="project-panel-video"
                        className={`px-3.5 py-2 min-h-[40px] text-xs font-bold rounded-lg transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                          activeModalTab === "video"
                            ? "bg-primary text-white dark:text-black shadow-glow"
                            : "text-muted hover:text-foreground"
                        }`}
                        onClick={() => setActiveModalTab("video")}
                      >
                        {t("projects.tabVideo", "Video")}
                      </button>
                    )}
                    {modalData.project.hasDiagram && (
                      <button
                        type="button"
                        role="tab"
                        id="project-tab-diagram"
                        aria-selected={activeModalTab === "diagram"}
                        aria-controls="project-panel-diagram"
                        className={`px-3.5 py-2 min-h-[40px] text-xs font-bold rounded-lg transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                          activeModalTab === "diagram"
                            ? "bg-primary text-white dark:text-black shadow-glow"
                            : "text-muted hover:text-foreground"
                        }`}
                        onClick={() => setActiveModalTab("diagram")}
                      >
                        {t("projects.tabDiagram", "Architecture")}
                      </button>
                    )}
                    {modalData.image && (
                      <button
                        type="button"
                        role="tab"
                        id="project-tab-image"
                        aria-selected={activeModalTab === "image"}
                        aria-controls="project-panel-image"
                        className={`px-3.5 py-2 min-h-[40px] text-xs font-bold rounded-lg transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                          activeModalTab === "image"
                            ? "bg-primary text-white dark:text-black shadow-glow"
                            : "text-muted hover:text-foreground"
                        }`}
                        onClick={() => setActiveModalTab("image")}
                      >
                        {t("projects.tabMockup", "Preview")}
                      </button>
                    )}
                  </div>

                  <button
                    ref={closeButtonRef}
                    type="button"
                    className="flex items-center gap-2 text-muted hover:text-primary transition-all bg-surface border border-border-muted px-4 py-2 min-h-[44px] rounded-xl cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    onClick={closeModal}
                  >
                    <span
                      className="material-symbols-outlined text-base"
                      aria-hidden="true"
                    >
                      close
                    </span>
                    <span className="text-sm font-semibold">
                      {t("projects.closeLightbox", "Close")}
                    </span>
                  </button>
                </div>
              </div>

              {/* Tab Panels */}
              {activeModalTab === "caseStudy" ? (
                <div
                  role="tabpanel"
                  id="project-panel-caseStudy"
                  aria-labelledby="project-tab-caseStudy"
                  className="flex-1 overflow-y-auto pr-1 space-y-6"
                >
                  {/* Top summary bar: tags + team/solo role + metrics */}
                  <div className="p-5 rounded-xl bg-surface border border-border-muted space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap gap-2">
                        {(PROJECT_TAGS[modalData.project.id] ?? []).map(
                          (tag) => (
                            <span
                              key={tag}
                              className="px-2.5 py-1 bg-primary/10 border border-primary/20 text-primary text-[10px] font-mono font-bold uppercase tracking-wider rounded-md"
                            >
                              {localizeTag(tag, t)}
                            </span>
                          ),
                        )}
                      </div>
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-raised border border-border-muted text-foreground text-xs font-mono font-semibold">
                        <span
                          className="material-symbols-outlined text-sm text-primary"
                          aria-hidden="true"
                        >
                          {modalData.project.isTeamProject
                            ? "groups"
                            : "person"}
                        </span>
                        {t(
                          `projects.p${modalData.project.id}.teamRole`,
                          modalData.project.teamRole ||
                            (modalData.project.isTeamProject
                              ? t("projects.teamBadge", "Team Project")
                              : t("projects.soloBadge", "Individual Project")),
                        )}
                      </span>
                    </div>

                    <p className="text-foreground text-sm md:text-base leading-relaxed">
                      {t(
                        `projects.p${modalData.project.id}.description`,
                        modalData.project.description,
                      )}
                    </p>

                    {modalData.project.metrics && (
                      <div className="p-3.5 rounded-xl bg-primary/5 border border-primary/20">
                        <p className="text-[10px] font-mono font-bold text-primary uppercase tracking-[0.1em] flex items-center gap-2 mb-1">
                          <span
                            className="material-symbols-outlined text-xs"
                            aria-hidden="true"
                          >
                            analytics
                          </span>
                          {t("projects.technicalOutcome", "Technical Outcome")}
                        </p>
                        <p className="font-mono font-semibold text-foreground text-sm">
                          {t(
                            `projects.p${modalData.project.id}.metrics`,
                            modalData.project.metrics,
                          )}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Rubric Case Study Details: Context, Background, Realizations, Learnings */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-5 rounded-xl bg-surface border border-border-muted space-y-2">
                      <h3 className="text-xs font-mono font-bold text-primary uppercase tracking-widest flex items-center gap-2">
                        <span
                          className="material-symbols-outlined text-sm"
                          aria-hidden="true"
                        >
                          info
                        </span>
                        {t("projects.context", "Context")}
                      </h3>
                      <p className="text-muted text-sm leading-relaxed">
                        {t(
                          `projects.p${modalData.project.id}.context`,
                          modalData.project.context,
                        )}
                      </p>
                    </div>

                    <div className="p-5 rounded-xl bg-surface border border-border-muted space-y-2">
                      <h3 className="text-xs font-mono font-bold text-primary uppercase tracking-widest flex items-center gap-2">
                        <span
                          className="material-symbols-outlined text-sm"
                          aria-hidden="true"
                        >
                          article
                        </span>
                        {t("projects.background", "Background")}
                      </h3>
                      <p className="text-muted text-sm leading-relaxed">
                        {t(
                          `projects.p${modalData.project.id}.background`,
                          modalData.project.background,
                        )}
                      </p>
                    </div>

                    <div className="p-5 rounded-xl bg-surface border border-border-muted space-y-2">
                      <h3 className="text-xs font-mono font-bold text-primary uppercase tracking-widest flex items-center gap-2">
                        <span
                          className="material-symbols-outlined text-sm"
                          aria-hidden="true"
                        >
                          verified
                        </span>
                        {t("projects.keyRealizations", "Key Realizations")}
                      </h3>
                      <p className="text-muted text-sm leading-relaxed">
                        {t(
                          `projects.p${modalData.project.id}.realizations`,
                          modalData.project.realizations,
                        )}
                      </p>
                    </div>

                    <div className="p-5 rounded-xl bg-surface border border-border-muted space-y-2">
                      <h3 className="text-xs font-mono font-bold text-primary uppercase tracking-widest flex items-center gap-2">
                        <span
                          className="material-symbols-outlined text-sm"
                          aria-hidden="true"
                        >
                          lightbulb
                        </span>
                        {t("projects.learnings", "Personal Learnings")}
                      </h3>
                      <p className="text-muted text-sm leading-relaxed">
                        {t(
                          `projects.p${modalData.project.id}.learnings`,
                          modalData.project.learnings,
                        )}
                      </p>
                    </div>
                  </div>

                  {/* Role & Personal Contribution */}
                  {modalData.project.personalContribution && (
                    <div className="p-5 rounded-xl bg-primary/5 border border-primary/20 space-y-2">
                      <h3 className="text-xs font-mono font-bold text-primary uppercase tracking-widest flex items-center gap-2">
                        <span
                          className="material-symbols-outlined text-sm"
                          aria-hidden="true"
                        >
                          {modalData.project.isTeamProject
                            ? "groups"
                            : "person"}
                        </span>
                        {t(
                          "projects.teamContribution",
                          "Role & Personal Contribution",
                        )}
                      </h3>
                      <p className="text-foreground text-sm leading-relaxed">
                        {t(
                          `projects.p${modalData.project.id}.personalContribution`,
                          modalData.project.personalContribution,
                        )}
                      </p>
                    </div>
                  )}

                  {/* Repository Link */}
                  {modalData.project.repoUrl && (
                    <div className="flex justify-end pt-1">
                      <a
                        href={modalData.project.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-3 px-6 py-3 min-h-[44px] bg-primary text-white dark:text-black font-bold text-sm rounded-xl hover:shadow-glow transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                      >
                        <FaGithub size={18} aria-hidden="true" />
                        <span>
                          {t("projects.viewRepository", "View Repository")}
                        </span>
                        <span
                          className="material-symbols-outlined text-sm"
                          aria-hidden="true"
                        >
                          arrow_forward
                        </span>
                      </a>
                    </div>
                  )}
                </div>
              ) : activeModalTab === "video" && modalData.project.videoUrl ? (
                <div
                  role="tabpanel"
                  id="project-panel-video"
                  aria-labelledby="project-tab-video"
                  className="w-full h-[60vh] md:h-[70vh] bg-black border border-border rounded-2xl relative overflow-hidden"
                >
                  <iframe
                    src={modalData.project.videoUrl.replace(
                      "youtube.com",
                      "youtube-nocookie.com",
                    )}
                    title={modalData.title}
                    className="w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    loading="lazy"
                  />
                </div>
              ) : activeModalTab === "image" && modalData.image ? (
                <div
                  role="tabpanel"
                  id="project-panel-image"
                  aria-labelledby="project-tab-image"
                  className="flex items-center justify-center flex-1 overflow-hidden"
                >
                  <img
                    src={modalData.image}
                    alt={modalData.title}
                    className="max-w-full max-h-[72vh] object-contain rounded-2xl border border-border shadow-2xl bg-surface"
                  />
                </div>
              ) : activeModalTab === "diagram" &&
                modalData.project.hasDiagram ? (
                <div
                  role="tabpanel"
                  id="project-panel-diagram"
                  aria-labelledby="project-tab-diagram"
                  className="w-full h-[60vh] md:h-[70vh] bg-surface border border-border rounded-2xl relative overflow-hidden select-none"
                >
                  {(() => {
                    const diagram = getDiagram(modalData.project.id, false);
                    if (diagram && diagram.nodes.length > 0) {
                      return (
                        <ReactFlowBlueprint
                          nodes={diagram.nodes}
                          edges={diagram.edges}
                          preview={false}
                          diagramId={modalData.project.id}
                        />
                      );
                    }
                    return (
                      <div className="p-6 text-center text-muted font-mono">
                        {t(
                          "projects.noBlueprint",
                          "No architecture blueprint available for this project.",
                        )}
                      </div>
                    );
                  })()}
                </div>
              ) : null}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-16 gap-10">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-[10px] font-bold uppercase tracking-wider mb-6">
              <span
                className="w-1 h-1 bg-primary rounded-full animate-pulse motion-reduce:animate-none"
                aria-hidden="true"
              />
              {t("projects.badge", "Featured Work")}
            </div>
            <h2
              id="projects-heading"
              className="text-4xl md:text-5xl font-display font-bold text-foreground mb-6 tracking-tight leading-[1.1]"
            >
              {t("projects.heading", "Engineering Case Studies")}
            </h2>
            <p className="text-muted text-lg leading-relaxed">
              {t(
                "projects.subheading",
                "Cloud architecture, security orchestration, and automation pipelines built for resilient enterprise environments.",
              )}
            </p>
          </div>

          {/* Filter buttons */}
          <div
            className="flex flex-wrap gap-2 p-1.5 bg-surface/50 backdrop-blur-md border border-border-muted rounded-2xl shadow-sm"
            role="group"
            aria-label={t("projects.filterAria", "Filter projects")}
          >
            {FILTER_TABS.map((tab) => {
              const displayLabel = t(FILTER_TAB_KEYS[tab], tab);
              return (
                <button
                  key={tab}
                  type="button"
                  aria-pressed={activeFilter === tab}
                  onClick={() => setActiveFilter(tab)}
                  className={`px-5 py-2.5 min-h-[44px] text-xs font-bold rounded-xl transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                    activeFilter === tab
                      ? "bg-primary text-white dark:text-black shadow-glow"
                      : "text-muted hover:text-foreground hover:bg-surface-raised"
                  }`}
                >
                  {displayLabel}
                </button>
              );
            })}
          </div>
        </div>

        <motion.div layout className="relative">
          <AnimatePresence mode="popLayout">
            {filtered.length === 0 ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3 }}
                className="bento-card justify-center items-center py-32 text-center w-full"
              >
                <span
                  className="material-symbols-outlined text-5xl text-primary/20 mb-4"
                  aria-hidden="true"
                >
                  search_off
                </span>
                <p className="text-muted font-medium">
                  {t("projects.noMatch", "No projects found for this category.")}
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="grid"
                layout
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6 w-full"
              >
                {filtered.map((project, index) => {
                  const isFeatured =
                    (activeFilter === "All" && index === 0) ||
                    (index === 0 && filtered.length > 2);
                  const gridClass = isFeatured
                    ? "lg:col-span-8 lg:row-span-2"
                    : "lg:col-span-4";

                  return (
                    <ProjectCard
                      key={project.id}
                      project={project}
                      publicUrl={publicUrl}
                      t={t}
                      onOpenModal={openModal}
                      featured={isFeatured}
                      className={gridClass}
                    />
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
};

/* ─── Project Card ──────────────────────────────────────────── */

interface ProjectCardProps {
  project: ProjectWithMeta;
  publicUrl: string;
  t: ReturnType<typeof useTranslation>["t"];
  onOpenModal: (data: ProjectModalData) => void;
  featured: boolean;
  className?: string;
}

const ProjectCard: React.FC<ProjectCardProps> = ({
  project,
  publicUrl,
  t,
  onOpenModal,
  featured,
  className,
}) => {
  const title = t(`projects.p${project.id}.title`, { defaultValue: project.title });
  const description = t(`projects.p${project.id}.description`, {
    defaultValue: project.description,
  });
  const metrics = t(`projects.p${project.id}.metrics`, {
    defaultValue: project.metrics,
  });
  const tags = PROJECT_TAGS[project.id] ?? [];
  const imageSrc = project.image ? `${publicUrl}projects/${project.image}` : undefined;
  const isParcelLocker =
    project.id === 1 || project.image?.toLowerCase().includes("smartparcelocker");

  const getYoutubeId = (url: string) => {
    const parts = url.split("/");
    return parts[parts.length - 1];
  };

  const openTab = (defaultTab: ModalTab) => {
    onOpenModal({
      project,
      title,
      image: imageSrc,
      defaultTab,
    });
  };

  const primaryMediaTab: ModalTab = project.videoUrl
    ? "video"
    : project.hasDiagram
      ? "diagram"
      : project.image
        ? "image"
        : "caseStudy";

  const previewAriaLabel = project.videoUrl
    ? t("projects.viewVideoAria", {
        title,
        defaultValue: `View video for ${title}`,
      })
    : project.hasDiagram
      ? t("projects.viewDiagramAria", {
          title,
          defaultValue: `View architecture diagram for ${title}`,
        })
      : project.image
        ? t("projects.viewMockupAria", {
            title,
            defaultValue: `View preview image for ${title}`,
          })
        : t("projects.openDetailsAria", {
            title,
            defaultValue: `Open case study for ${title}`,
          });

  return (
    <motion.article
      layout
      initial={{ opacity: 0, scale: 0.9, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9, y: 20 }}
      transition={{
        opacity: { duration: 0.25 },
        scale: { duration: 0.25 },
        y: { duration: 0.25 },
        layout: { type: "spring", stiffness: 300, damping: 30 },
      }}
      className={`bento-card group min-w-0 ${className ?? ""}`}
    >
      <div className="flex flex-col h-full min-w-0">
        {/* Media area — non-button preview container + semantic overlay button */}
        {(featured || project.hasDiagram || project.image || project.videoUrl) && (
          <div
            className={`relative mb-6 rounded-xl overflow-hidden bg-background/50 border border-border-muted ${featured ? "h-64 sm:h-80 md:h-[450px]" : "h-48"}`}
          >
            {/* Visual media layer (non-interactive) */}
            <div className="w-full h-full flex items-center justify-center pointer-events-none select-none">
              {project.videoUrl ? (
                <div className="relative w-full h-full group/video">
                  <img
                    src={`https://img.youtube.com/vi/${getYoutubeId(project.videoUrl)}/maxresdefault.jpg`}
                    alt={t("projects.thumbnailAlt", {
                      title,
                      defaultValue: `${title} - Video Thumbnail`,
                    })}
                    className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity"
                    loading="lazy"
                    width={640}
                    height={360}
                    decoding="async"
                    onError={(e) => {
                      const img = e.currentTarget;
                      if (!img.dataset.fallbackApplied && project.videoUrl) {
                        img.dataset.fallbackApplied = "true";
                        img.src = `https://img.youtube.com/vi/${getYoutubeId(project.videoUrl)}/hqdefault.jpg`;
                      }
                    }}
                  />
                  {/* Play Icon Overlay */}
                  <div
                    className="absolute inset-0 flex items-center justify-center"
                    aria-hidden="true"
                  >
                    <div className="w-14 h-14 rounded-full bg-primary/20 border border-primary text-primary flex items-center justify-center shadow-glow group-hover:scale-110 group-hover:bg-primary group-hover:text-white dark:group-hover:text-black transition-all duration-300">
                      <span
                        className="material-symbols-outlined text-3xl pl-1"
                        aria-hidden="true"
                      >
                        play_arrow
                      </span>
                    </div>
                  </div>
                </div>
              ) : project.hasDiagram ? (
                (() => {
                  const diagram = getDiagram(project.id, !featured);
                  return (
                    <div className="w-full h-full opacity-90 group-hover:opacity-100 transition-opacity">
                      <ReactFlowBlueprint
                        nodes={diagram.nodes}
                        edges={diagram.edges}
                        preview={true}
                        diagramId={project.id}
                      />
                    </div>
                  );
                })()
              ) : imageSrc ? (
                <img
                  alt={t("projects.screenshotAlt", {
                    title,
                    defaultValue: `${title} - Screenshot`,
                  })}
                  className={`w-full h-full object-cover ${isParcelLocker ? "object-top" : "object-center"} group-hover:scale-[1.02] transition-transform duration-300`}
                  src={imageSrc}
                  loading="lazy"
                  width={600}
                  height={400}
                  decoding="async"
                />
              ) : (
                <div className="flex flex-col items-center gap-2 text-primary/40">
                  <span
                    className="material-symbols-outlined text-5xl"
                    aria-hidden="true"
                  >
                    architecture
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-widest">
                    {t("projects.internalArch", "Internal Architecture")}
                  </span>
                </div>
              )}
            </div>

            {/* Semantic click/keyboard overlay trigger for preview */}
            <button
              type="button"
              onClick={() => openTab(primaryMediaTab)}
              aria-label={previewAriaLabel}
              className="absolute inset-0 z-[1] w-full h-full cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary rounded-xl"
            />

            {/* Top-right action toolbar (>=44x44px touch targets) */}
            <div className="absolute top-3 right-3 z-[2] flex gap-2">
              {project.repoUrl && (
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] min-w-[44px] rounded-lg bg-surface/90 backdrop-blur-md border border-border-muted flex items-center justify-center text-foreground hover:bg-primary hover:text-white dark:hover:text-black transition-all shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  onClick={(e) => e.stopPropagation()}
                  aria-label={t("projects.viewRepoAria", {
                    title,
                    defaultValue: `View source repository for ${title}`,
                  })}
                  title={t("projects.viewRepository", "View Repository")}
                >
                  <FaGithub size={16} aria-hidden="true" />
                </a>
              )}
              {imageSrc && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    openTab("image");
                  }}
                  className="min-h-[44px] min-w-[44px] rounded-lg bg-surface/90 backdrop-blur-md border border-border-muted flex items-center justify-center text-foreground hover:bg-primary hover:text-white dark:hover:text-black transition-all shadow-lg cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  aria-label={t("projects.viewMockupAria", {
                    title,
                    defaultValue: `View preview image for ${title}`,
                  })}
                  title={t("projects.tabMockup", "Preview")}
                >
                  <span
                    className="material-symbols-outlined text-base"
                    aria-hidden="true"
                  >
                    image
                  </span>
                </button>
              )}
              {project.hasDiagram && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    openTab("diagram");
                  }}
                  className="min-h-[44px] min-w-[44px] rounded-lg bg-surface/90 backdrop-blur-md border border-border-muted flex items-center justify-center text-foreground hover:bg-primary hover:text-white dark:hover:text-black transition-all shadow-lg cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  aria-label={t("projects.viewDiagramAria", {
                    title,
                    defaultValue: `View architecture diagram for ${title}`,
                  })}
                  title={t("projects.tabDiagram", "Architecture")}
                >
                  <span
                    className="material-symbols-outlined text-base"
                    aria-hidden="true"
                  >
                    account_tree
                  </span>
                </button>
              )}
              {project.videoUrl && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    openTab("video");
                  }}
                  className="min-h-[44px] min-w-[44px] rounded-lg bg-surface/90 backdrop-blur-md border border-border-muted flex items-center justify-center text-foreground hover:bg-primary hover:text-white dark:hover:text-black transition-all shadow-lg cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  aria-label={t("projects.viewVideoAria", {
                    title,
                    defaultValue: `View video for ${title}`,
                  })}
                  title={t("projects.tabVideo", "Video")}
                >
                  <span
                    className="material-symbols-outlined text-base"
                    aria-hidden="true"
                  >
                    play_circle
                  </span>
                </button>
              )}
            </div>
          </div>
        )}

        <div className="flex-grow flex flex-col min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            {tags.map((tag) => (
              <span
                key={tag}
                className="px-2 py-0.5 bg-primary/5 border border-primary/10 text-primary text-[9px] font-mono font-bold uppercase tracking-tight rounded-md"
              >
                {localizeTag(tag, t)}
              </span>
            ))}
            {project.isTeamProject && (
              <span className="px-2 py-0.5 bg-surface-raised border border-border-muted text-muted text-[9px] font-mono font-semibold uppercase tracking-tight rounded-md">
                {t("projects.teamBadge", "Team Project")}
              </span>
            )}
          </div>

          <h3
            className={`font-display font-bold text-foreground mb-3 leading-tight ${featured ? "text-2xl md:text-3xl" : "text-lg"}`}
          >
            {title}
          </h3>

          <p
            className={`text-muted leading-relaxed mb-6 flex-grow ${featured ? "text-base md:text-lg lg:max-w-3xl" : "text-sm line-clamp-3"}`}
          >
            {description}
          </p>

          <div
            className={`mt-auto pt-6 border-t border-border-muted flex flex-col gap-4 ${featured ? "lg:flex-row lg:items-center lg:justify-between lg:gap-6" : ""}`}
          >
            {project.metrics && (
              <div
                className={`flex flex-col gap-2 p-3 rounded-xl bg-primary/5 border border-primary/10 min-w-0 w-full ${featured ? "lg:min-w-[360px] lg:flex-1" : ""}`}
              >
                <p className="text-[10px] font-mono font-bold text-primary uppercase tracking-[0.1em] flex items-center gap-2">
                  <span
                    className="material-symbols-outlined text-xs"
                    aria-hidden="true"
                  >
                    analytics
                  </span>
                  {t("projects.technicalOutcome", "Technical Outcome")}
                </p>
                <p
                  className={`font-mono font-semibold text-foreground leading-snug ${featured ? "text-base" : "text-[11px]"}`}
                >
                  {metrics}
                </p>
              </div>
            )}

            <div
              className={`flex flex-wrap items-center gap-3 ${featured ? "lg:flex-shrink-0" : "w-full"}`}
            >
              <button
                type="button"
                onClick={() => openTab("caseStudy")}
                aria-label={t("projects.openDetailsAria", {
                  title,
                  defaultValue: `Open case study for ${title}`,
                })}
                className={`inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-xl font-bold text-xs transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  featured
                    ? "bg-surface-raised border border-border-muted text-foreground hover:border-primary/50 hover:text-primary"
                    : "w-full bg-surface-raised border border-border-muted text-foreground hover:bg-primary hover:text-white dark:hover:text-black hover:border-primary"
                }`}
              >
                <span
                  className="material-symbols-outlined text-base"
                  aria-hidden="true"
                >
                  article
                </span>
                <span>{t("projects.openCaseStudy", "Read Case Study")}</span>
              </button>

              {featured && project.repoUrl && (
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-3 px-7 py-3.5 min-h-[44px] bg-primary text-white dark:text-black font-bold text-sm rounded-2xl hover:shadow-glow hover:-translate-y-0.5 transition-all group/btn focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <FaGithub size={18} aria-hidden="true" />
                  <span>{t("projects.viewRepository", "View Repository")}</span>
                  <span
                    className="material-symbols-outlined text-sm group-hover/btn:translate-x-1 transition-transform"
                    aria-hidden="true"
                  >
                    arrow_forward
                  </span>
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </motion.article>
  );
};

export default Projects;
