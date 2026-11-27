import React from "react";
import { useTranslation } from "react-i18next";
import cvData from "../data/cv.json";

const CV: React.FC = () => {
  const { t } = useTranslation();
  const publicUrl = import.meta.env.BASE_URL;
  const pdfHref = `${publicUrl}CV_Maximus.pdf`;

  return (
    <section
      id="cv"
      aria-labelledby="cv-heading"
      className="py-20 md:py-28 bg-background relative overflow-hidden"
    >
      {/* Subtle ambient glow */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[640px] h-[640px] bg-primary/[0.04] rounded-full blur-[140px] pointer-events-none"
        aria-hidden="true"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header & Dossier CTAs */}
        <div className="text-center max-w-2xl mx-auto">
          <h2
            id="cv-heading"
            className="text-4xl md:text-5xl font-display font-bold mb-4 text-foreground uppercase tracking-tighter"
          >
            {t("cv.heading", "Curriculum Vitae")}
          </h2>
          <p className="text-muted font-mono text-sm mb-10 max-w-lg mx-auto leading-relaxed">
            &gt;{" "}
            {t(
              "cv.dossier_ready",
              "Technical dossier is compiled and ready for retrieval. Open or download the PDF for complete engineering history and certifications.",
            )}
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <a
              href={pdfHref}
              target="_blank"
              rel="noopener noreferrer"
              className="group min-h-[44px] w-full sm:w-auto px-8 py-4 bg-primary/10 border border-primary text-primary font-mono text-sm font-bold hover:bg-primary hover:text-white dark:hover:text-black transition-all rounded-sm uppercase tracking-widest shadow-[0_0_30px_rgba(191,148,255,0.18)] flex items-center justify-center gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <span
                className="material-symbols-outlined text-lg"
                aria-hidden="true"
              >
                open_in_new
              </span>
              {t("cv.viewPDF", "View Full Dossier (PDF)")}
            </a>

            <a
              href={pdfHref}
              download="CV_Maximus_Mukiza.pdf"
              aria-label={t("cv.downloadPDF", "Download PDF")}
              className="min-h-[44px] w-full sm:w-auto px-6 py-4 bg-surface border border-border-muted text-foreground font-mono text-xs sm:text-sm font-bold hover:border-primary/50 hover:text-primary transition-all rounded-sm uppercase tracking-widest flex items-center justify-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <span
                className="material-symbols-outlined text-lg"
                aria-hidden="true"
              >
                download
              </span>
              {t("cv.downloadPDF", "Download PDF")}
            </a>
          </div>
        </div>

        {/* Structured Certifications & Credentials Grid */}
        <div className="mt-16 max-w-5xl mx-auto space-y-8">
          {/* Certifications */}
          <div>
            <h3 className="text-sm font-semibold text-primary uppercase tracking-[0.2em] mb-6 flex items-center gap-3">
              <span
                className="material-symbols-outlined text-lg"
                aria-hidden="true"
              >
                workspace_premium
              </span>
              {t("cv.certificationsTitle", "Certifications")}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {cvData.certifications.map((cert) => (
                <div
                  key={cert.nameKey}
                  className="bento-card !p-5 !flex-row items-center justify-between gap-4 border-border-muted hover:border-primary/40"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0">
                      <span
                        className="material-symbols-outlined text-xl"
                        aria-hidden="true"
                      >
                        verified
                      </span>
                    </div>
                    <p className="text-sm font-display font-bold text-foreground leading-snug">
                      {t(cert.nameKey)}
                    </p>
                  </div>
                  <span className="text-[11px] font-mono text-muted whitespace-nowrap bg-surface-raised px-2.5 py-1 rounded border border-border-muted shrink-0">
                    {t(cert.dateKey)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Education & Credentials Summary */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bento-card !p-6 !justify-start gap-4">
              <h3 className="text-xs font-mono font-bold text-muted uppercase tracking-widest flex items-center gap-2.5">
                <span
                  className="material-symbols-outlined text-primary text-base"
                  aria-hidden="true"
                >
                  school
                </span>
                {t("cv.educationTitle", "Education")}
              </h3>
              <div className="space-y-4">
                {cvData.education.map((edu) => (
                  <div
                    key={edu.degreeKey}
                    className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1"
                  >
                    <div>
                      <p className="text-sm font-display font-bold text-foreground">
                        {t(edu.degreeKey)}
                      </p>
                      <p className="text-xs text-muted">
                        {t(edu.universityKey)}
                      </p>
                    </div>
                    <span className="text-[11px] font-mono text-primary whitespace-nowrap">
                      {t(edu.dateKey)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bento-card !p-6 !justify-start gap-4">
              <h3 className="text-xs font-mono font-bold text-muted uppercase tracking-widest flex items-center gap-2.5">
                <span
                  className="material-symbols-outlined text-primary text-base"
                  aria-hidden="true"
                >
                  terminal
                </span>
                {t("cv.skillsTitle", "Skills")}
              </h3>
              <div className="flex flex-wrap gap-2">
                {[
                  ...cvData.skills.cloudInfrastructure,
                  ...cvData.skills.securityMonitoring.slice(0, 3),
                  ...cvData.skills.scriptingAutomation.slice(0, 2),
                ].map((skill) => (
                  <span
                    key={skill}
                    className="px-2.5 py-1 text-xs font-mono text-muted bg-surface-raised border border-border-muted rounded-md"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CV;
