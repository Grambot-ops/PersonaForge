import React from "react";
import { useTranslation } from "react-i18next";
import cvData from "../data/cv.json";

interface CvCertificationEntry {
  name: string;
  issuer: string;
  year?: string;
  issued?: string;
  expires?: string;
  credentialId?: string;
  credentialUrl?: string;
  tags?: string[];
}

interface RawCvShape {
  certifications?: Array<CvCertificationEntry | Record<string, unknown>>;
}

const FALLBACK_CERTIFICATIONS: CvCertificationEntry[] = [
  {
    name: "Cisco DevNet Associate",
    issuer: "Cisco",
    year: "2026",
    credentialUrl:
      "https://www.credly.com/badges/9cee57b1-81ea-4c72-b29e-fb78455ce47b",
  },
  {
    name: "Singularity AI SIEM Foundations",
    issuer: "SentinelOne",
    issued: "Mar 2026",
    expires: "Mar 2027",
    credentialId: "s1-ygjdu5g",
    credentialUrl:
      "https://university.sentinelone.com/c/xbkA94MmS3WO2wK09hLaIQ",
  },
  {
    name: "Singularity Cloud Security Foundations",
    issuer: "SentinelOne",
    issued: "Mar 2026",
    expires: "Mar 2027",
    credentialId: "s1-ktc5jb4",
    credentialUrl:
      "https://university.sentinelone.com/c/4px8ynuPQcCOT_E1j5dmVQ",
  },
  {
    name: "LPI Linux Essentials",
    issuer: "Linux Professional Institute",
    year: "2025",
  },
  {
    name: "Chainguard AI/ML Guardian",
    issuer: "Chainguard",
    year: "2025",
  },
  {
    name: "Chainguard Vulnslayer",
    issuer: "Chainguard",
    year: "2025",
  },
  {
    name: "Introduction to Platform Engineering",
    issuer: "The Linux Foundation",
    year: "2025",
  },
];

function normalizeCertifications(raw: RawCvShape): CvCertificationEntry[] {
  if (
    Array.isArray(raw.certifications) &&
    raw.certifications.length > 0 &&
    "name" in raw.certifications[0] &&
    typeof raw.certifications[0].name === "string"
  ) {
    return raw.certifications as CvCertificationEntry[];
  }
  return FALLBACK_CERTIFICATIONS;
}

const NL_MONTH_MAP: Record<string, string> = {
  Jan: "jan",
  Feb: "feb",
  Mar: "mrt",
  Apr: "apr",
  May: "mei",
  Jun: "jun",
  Jul: "jul",
  Aug: "aug",
  Sep: "sep",
  Oct: "okt",
  Nov: "nov",
  Dec: "dec",
};

function localizeCertDate(value: string, language: string): string {
  if (!language.toLowerCase().startsWith("nl")) return value;
  return value.replace(
    /\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/g,
    (month) => NL_MONTH_MAP[month] ?? month,
  );
}

/**
 * Verified Credentials & CV section.
 * Displays all 7 verified certifications with issuer, dates, credential IDs, and
 * external verification links alongside a clean PDF dossier action bar.
 */
const CV: React.FC = () => {
  const { t, i18n } = useTranslation();
  const publicUrl = import.meta.env.BASE_URL;
  const pdfHref = `${publicUrl}CV_Maximus.pdf`;

  const certifications = normalizeCertifications(cvData as unknown as RawCvShape);

  return (
    <section
      id="cv"
      aria-labelledby="cv-heading"
      className="py-20 md:py-28 border-t border-[var(--border-subtle,var(--border-muted))] bg-background relative"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header & CV PDF Action Bar */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12 md:mb-16">
          <div className="max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-primary mb-2.5">
              {t("cv.eyebrow", "05 · Credentials & Dossier")}
            </p>
            <h2
              id="cv-heading"
              className="text-3xl sm:text-4xl font-display font-bold tracking-[-0.02em] text-foreground normal-case"
            >
              {t("cv.title", "Verified Credentials & CV")}
            </h2>
            <p className="mt-3 text-base text-muted leading-relaxed max-w-[60ch]">
              {t(
                "cv.subtitle",
                "Verified industry certifications across DevNet automation, AI SIEM, cloud security, container supply chain, and platform engineering.",
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href={pdfHref}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] px-5 py-2.5 rounded-md bg-primary text-white dark:text-black font-sans font-medium text-sm hover:bg-primary-dark transition-colors inline-flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <span
                className="material-symbols-outlined text-base"
                aria-hidden="true"
              >
                open_in_new
              </span>
              <span>{t("cv.viewPDF", "View CV (PDF)")}</span>
            </a>

            <a
              href={pdfHref}
              download="CV_Maximus_Mukiza.pdf"
              aria-label={t("cv.downloadPDF", "Download PDF")}
              className="min-h-[44px] px-5 py-2.5 rounded-md bg-surface border border-[var(--border-subtle,var(--border-muted))] text-foreground font-sans font-medium text-sm hover:border-primary/60 hover:text-primary transition-colors inline-flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <span
                className="material-symbols-outlined text-base"
                aria-hidden="true"
              >
                download
              </span>
              <span>{t("cv.downloadPDF", "Download PDF")}</span>
            </a>
          </div>
        </div>

        {/* Certifications subheading */}
        <div className="flex items-center justify-between gap-4 mb-6">
          <h3 className="font-mono text-xs uppercase tracking-[0.14em] text-muted">
            {t("cv.certificationsTitle", "Verified Certifications")}
          </h3>
          <span className="font-mono text-xs tabular-nums text-muted">
            {String(certifications.length).padStart(2, "0")}
          </span>
        </div>

        {/* 1px hairline certification grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {certifications.map((cert) => {
            const rawDateLabel = cert.issued ?? cert.year ?? "";
            const dateLabel = rawDateLabel
              ? localizeCertDate(rawDateLabel, i18n.language)
              : "";
            const expiresLabel = cert.expires
              ? localizeCertDate(cert.expires, i18n.language)
              : "";
            return (
              <article
                key={`${cert.issuer}-${cert.name}`}
                className="bg-surface border border-[var(--border-subtle,var(--border-muted))] rounded-lg p-5 flex flex-col justify-between gap-5 hover:border-primary/50 transition-colors"
              >
                <div>
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-primary font-medium">
                      {cert.issuer}
                    </span>
                    {dateLabel && (
                      <span className="font-mono text-[11px] tabular-nums text-muted shrink-0">
                        {dateLabel}
                      </span>
                    )}
                  </div>

                  <h4 className="mt-2 text-base font-display font-semibold text-foreground leading-snug normal-case">
                    {cert.name}
                  </h4>

                  {(expiresLabel || cert.credentialId) && (
                    <dl className="mt-3 space-y-1 font-mono text-[11px] tabular-nums text-muted">
                      {expiresLabel && (
                        <div className="flex items-center gap-1.5">
                          <dt className="text-muted/80">
                            {t("cv.expiresLabel", "Expires")}:
                          </dt>
                          <dd className="text-foreground/80">{expiresLabel}</dd>
                        </div>
                      )}
                      {cert.credentialId && (
                        <div className="flex items-center gap-1.5">
                          <dt className="text-muted/80">
                            {t("cv.credentialIdLabel", "ID")}:
                          </dt>
                          <dd className="text-foreground/80 break-all">
                            {cert.credentialId}
                          </dd>
                        </div>
                      )}
                    </dl>
                  )}

                  {Array.isArray(cert.tags) && cert.tags.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {cert.tags.map((tag) => (
                        <span
                          key={tag}
                          className="px-2 py-0.5 text-[11px] font-mono text-muted bg-background/70 border border-[var(--border-subtle,var(--border-muted))] rounded"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-[var(--border-subtle,var(--border-muted))] flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-muted">
                    <span
                      className="material-symbols-outlined text-sm text-accent"
                      aria-hidden="true"
                    >
                      verified
                    </span>
                    <span>{t("cv.verifiedBadge", "Verified")}</span>
                  </span>

                  {cert.credentialUrl && (
                    <a
                      href={cert.credentialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[44px] -my-2.5 px-2 inline-flex items-center gap-1 font-mono text-xs font-medium text-primary hover:underline rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    >
                      <span>{t("cv.verifyCredential", "Verify")}</span>
                      <span
                        className="material-symbols-outlined text-sm"
                        aria-hidden="true"
                      >
                        arrow_outward
                      </span>
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default CV;
