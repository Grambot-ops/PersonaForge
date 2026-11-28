import React from "react";
import { useTranslation } from "react-i18next";
import cvData from "../data/cv.json";

interface CvExperienceEntry {
  role: string;
  company: string;
  location?: string;
  period: string;
  type?: string;
  summary?: string;
  highlights?: string[];
}

interface CvEducationEntry {
  degree: string;
  institution: string;
  period: string;
  location?: string;
  status?: string;
  focus?: string;
}

interface CvHonorEntry {
  title: string;
  organization: string;
  year: string;
  description?: string;
}

interface CvLanguageEntry {
  language: string;
  proficiency: string;
}

interface RawCvShape {
  experience?: CvExperienceEntry[];
  education?: Array<CvEducationEntry | Record<string, unknown>>;
  honors?: CvHonorEntry[];
  languages?: Array<CvLanguageEntry | string>;
}

const FALLBACK_EXPERIENCE: CvExperienceEntry[] = [
  {
    role: "DevSecOps & AI Infrastructure Engineer",
    company: "VanRoey",
    location: "Turnhout, Belgium · Hybrid",
    period: "Feb 2026 – Present",
    summary:
      "Architecting and operating VanRoey's SOC automation platform, 4-repo Azure OpenTofu/Terragrunt infrastructure, GitHub Actions supply-chain security gates, and self-hosted vLLM alert triage on NVIDIA DGX Spark.",
  },
  {
    role: "IT Support",
    company: "TSG Group",
    location: "Turnhout, Belgium · On-site",
    period: "Jun 2025 – Aug 2025",
    summary:
      "Streamlined high-volume delivery tracking (~800 orders/week), operational data quality, and client technical support.",
  },
  {
    role: "Fitness Instructor / Assistant",
    company: "OmniMove",
    location: "Belgium · On-site",
    period: "May 2024 – Aug 2025",
    summary:
      "Built 20+ individualized strength programs while handling client communication and membership onboarding.",
  },
  {
    role: "IT Assistant (Student)",
    company: "B-PAC BV",
    location: "Grobbendonk, Belgium · On-site",
    period: "Jul 2024 – Aug 2024",
    summary:
      "Redesigned the e-commerce storefront UX and product presentation in a multidisciplinary team.",
  },
  {
    role: "ICT Intern",
    company: "Campus Vesta",
    location: "Antwerp, Belgium · On-site",
    period: "Mar 2023",
    summary:
      "Hands-on IT infrastructure and systems support in a public-safety training campus environment.",
  },
];

const FALLBACK_EDUCATION: CvEducationEntry[] = [
  {
    degree: "Master's Degree, Cybersecurity",
    institution: "University West",
    period: "Aug 2026 – Present",
    status: "In Progress",
  },
  {
    degree: "Bachelor's Degree, Computer Science (Cloud & Cybersecurity)",
    institution: "Thomas More University of Applied Sciences",
    period: "Graduated 2026",
  },
];

const FALLBACK_LANGUAGES: CvLanguageEntry[] = [
  { language: "Dutch", proficiency: "Native" },
  { language: "English", proficiency: "Full Professional" },
  { language: "French", proficiency: "Working Proficiency" },
];

function normalizeExperience(raw: RawCvShape): CvExperienceEntry[] {
  if (
    Array.isArray(raw.experience) &&
    raw.experience.length > 0 &&
    typeof raw.experience[0]?.role === "string"
  ) {
    return raw.experience;
  }
  return FALLBACK_EXPERIENCE;
}

function normalizeEducation(raw: RawCvShape): CvEducationEntry[] {
  if (
    Array.isArray(raw.education) &&
    raw.education.length > 0 &&
    "degree" in raw.education[0] &&
    typeof raw.education[0].degree === "string"
  ) {
    return raw.education as CvEducationEntry[];
  }
  return FALLBACK_EDUCATION;
}

function normalizeLanguages(raw: RawCvShape): CvLanguageEntry[] {
  if (
    Array.isArray(raw.languages) &&
    raw.languages.length > 0 &&
    typeof raw.languages[0] === "object" &&
    raw.languages[0] !== null &&
    "language" in raw.languages[0]
  ) {
    return raw.languages as CvLanguageEntry[];
  }
  return FALLBACK_LANGUAGES;
}

/**
 * Editorial About & Career Trajectory section.
 * Pairs a naturally-proportioned portrait + tabular specs on the left with a concise
 * engineering bio, 1px vertical experience/education timeline, and NVDOS 2025 honors on the right.
 */
const About: React.FC = () => {
  const { t } = useTranslation();
  const publicUrl = import.meta.env.BASE_URL;
  const rawCv = cvData as unknown as RawCvShape;

  const translatedExperience = t("about.experienceItems", {
    returnObjects: true,
  });
  const experience: CvExperienceEntry[] =
    Array.isArray(translatedExperience) &&
    translatedExperience.length > 0 &&
    typeof (translatedExperience[0] as CvExperienceEntry)?.role === "string"
      ? (translatedExperience as CvExperienceEntry[])
      : normalizeExperience(rawCv);

  const translatedEducation = t("about.educationItems", {
    returnObjects: true,
  });
  const education: CvEducationEntry[] =
    Array.isArray(translatedEducation) &&
    translatedEducation.length > 0 &&
    typeof (translatedEducation[0] as CvEducationEntry)?.degree === "string"
      ? (translatedEducation as CvEducationEntry[])
      : normalizeEducation(rawCv);

  const translatedLanguages = t("about.languages", {
    returnObjects: true,
  });
  const languages: CvLanguageEntry[] =
    Array.isArray(translatedLanguages) &&
    translatedLanguages.length > 0 &&
    typeof (translatedLanguages[0] as CvLanguageEntry)?.language === "string"
      ? (translatedLanguages as CvLanguageEntry[])
      : normalizeLanguages(rawCv);

  const translatedNow = t("about.nowItems", { returnObjects: true });
  const nowItems: string[] = Array.isArray(translatedNow)
    ? translatedNow.filter((item): item is string => typeof item === "string")
    : [];

  const translatedHonors = t("about.honorsItems", {
    returnObjects: true,
  });
  const honors: CvHonorEntry[] =
    Array.isArray(translatedHonors) &&
    translatedHonors.length > 0 &&
    typeof (translatedHonors[0] as CvHonorEntry)?.title === "string"
      ? (translatedHonors as CvHonorEntry[])
      : Array.isArray(rawCv.honors) && rawCv.honors.length > 0
        ? rawCv.honors
        : [
            {
              title: t(
                "about.honorsNvdosTitle",
                "Winner — Case Van Havermaet (NVDOS 2025)",
              ),
              organization: t(
                "about.honorsNvdosOrg",
                "Nacht van de Ondernemende Student · Thomas More",
              ),
              year: "2025",
              description: t(
                "about.honorsNvdosDesc",
                "First place in the entrepreneurial case challenge presented by Van Havermaet at Thomas More.",
              ),
            },
          ];

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="py-20 md:py-28 border-t border-[var(--border-subtle,var(--border-muted))] bg-background relative"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className="mb-12 md:mb-16">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-primary mb-2.5">
            {t("about.eyebrow", "02 · Profile & Trajectory")}
          </p>
          <h2
            id="about-heading"
            className="text-3xl sm:text-4xl font-display font-bold tracking-[-0.02em] text-foreground normal-case"
          >
            {t("about.title", "Engineering Profile")}
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left column — cleanly framed portrait + compact tabular specs */}
          <div className="lg:col-span-4 space-y-6">
            <figure className="max-w-[340px] rounded-lg overflow-hidden border border-[var(--border-subtle,var(--border-muted))] bg-surface">
              <img
                src={`${publicUrl}images/Profile.webp`}
                alt="Maximus Mukiza"
                width={340}
                height={425}
                loading="lazy"
                decoding="async"
                className="w-full h-auto aspect-[4/5] object-cover object-top block"
              />
            </figure>

            {/* Compact tabular monospace profile specs */}
            <dl className="max-w-[340px] border-t border-b border-[var(--border-subtle,var(--border-muted))] divide-y divide-[var(--border-subtle,var(--border-muted))] text-xs font-mono">
              <div className="py-3 flex flex-col gap-1">
                <dt className="text-[11px] uppercase tracking-[0.12em] text-muted">
                  {t("about.locationLabel", "Location")}
                </dt>
                <dd className="text-foreground">
                  {t(
                    "about.locationValue",
                    "Vorselaar, Flemish Region, Belgium",
                  )}
                </dd>
              </div>

              <div className="py-3 flex flex-col gap-1">
                <dt className="text-[11px] uppercase tracking-[0.12em] text-muted">
                  {t("about.currentRoleLabel", "Current Role")}
                </dt>
                <dd className="text-foreground">
                  {t("about.currentRoleValue", "VanRoey · Feb 2026 – Present")}
                </dd>
              </div>

              <div className="py-3 flex flex-col gap-1">
                <dt className="text-[11px] uppercase tracking-[0.12em] text-muted">
                  {t("about.educationLabel", "Education")}
                </dt>
                <dd className="text-foreground space-y-1">
                  <span className="block">
                    {t(
                      "about.educationValue",
                      "MSc Cybersecurity · University West",
                    )}
                  </span>
                  <span className="block text-muted">
                    {t(
                      "about.bachelorValue",
                      "BSc Computer Science · Thomas More",
                    )}
                  </span>
                </dd>
              </div>

              <div className="py-3 flex flex-col gap-1.5">
                <dt className="text-[11px] uppercase tracking-[0.12em] text-muted">
                  {t("about.languagesTitle", "Languages")}
                </dt>
                <dd className="flex flex-wrap gap-x-3 gap-y-1 text-foreground">
                  {languages.map((item) => (
                    <span key={item.language} className="inline-flex gap-1">
                      <span>{item.language}</span>
                      <span className="text-muted">({item.proficiency})</span>
                    </span>
                  ))}
                </dd>
              </div>
            </dl>
          </div>

          {/* Right column — LinkedIn-aligned bio, 1px vertical timeline, Honors */}
          <div className="lg:col-span-8 space-y-12">
            {/* Bio */}
            <div className="space-y-4 max-w-[62ch]">
              <p className="text-base sm:text-lg text-foreground/95 leading-relaxed font-sans">
                {t(
                  "about.bio1",
                  "I'm a DevSecOps & AI Infrastructure Engineer at VanRoey, where I build and operate the automation platform behind the Security Operations Center — from event-driven SOAR microservices and multi-repository Azure OpenTofu infrastructure to self-hosted vLLM inference on NVIDIA DGX Spark.",
                )}
              </p>
              <p className="text-base text-muted leading-relaxed font-sans">
                {t(
                  "about.bio2",
                  "Alongside production engineering, I am pursuing an MSc in Cybersecurity at University West after completing my BSc in Computer Science at Thomas More. My work focuses on shift-left supply-chain security, deterministic infrastructure as code, and reliable AI systems built for live operational pressure.",
                )}
              </p>

              <div className="pt-3 flex flex-wrap gap-3">
                <a
                  href={`${publicUrl}CV_Maximus.pdf`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] px-5 py-2.5 rounded-md bg-surface border border-[var(--border-subtle,var(--border-muted))] text-foreground text-sm font-medium hover:border-primary/60 hover:text-primary transition-colors inline-flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <span>{t("about.viewCV", "View CV (PDF)")}</span>
                  <span
                    className="material-symbols-outlined text-base"
                    aria-hidden="true"
                  >
                    open_in_new
                  </span>
                </a>
                <a
                  href={`${publicUrl}CV_Maximus.pdf`}
                  download="CV_Maximus_Mukiza.pdf"
                  className="min-h-[44px] px-5 py-2.5 rounded-md bg-transparent border border-transparent hover:border-[var(--border-subtle,var(--border-muted))] hover:bg-surface/60 text-muted hover:text-foreground text-sm font-medium transition-colors inline-flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <span
                    className="material-symbols-outlined text-base"
                    aria-hidden="true"
                  >
                    download
                  </span>
                  <span>{t("about.downloadCV", "Download PDF")}</span>
                </a>
              </div>
            </div>

            {/* Now — what I'm working on, with an explicit "updated" date so staleness is visible */}
            {nowItems.length > 0 && (
              <div
                className="max-w-[62ch] p-5 rounded-lg bg-surface border border-[var(--border-subtle,var(--border-muted))]"
                aria-labelledby="about-now-heading"
              >
                <div className="flex items-baseline justify-between gap-3 mb-3">
                  <h3
                    id="about-now-heading"
                    className="font-mono text-xs uppercase tracking-[0.14em] text-primary"
                  >
                    {t("about.nowTitle", "Now")}
                  </h3>
                  <span className="font-mono text-[11px] text-muted">
                    {t("about.nowUpdated", "Updated Nov 2026")}
                  </span>
                </div>
                <ul className="space-y-2 list-none">
                  {nowItems.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm text-foreground/90 leading-relaxed"
                    >
                      <span
                        className="w-1.5 h-1.5 rounded-full bg-accent shrink-0 mt-2"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* 1px Vertical Experience & Education Trajectory */}
            <div>
              <h3 className="font-mono text-xs uppercase tracking-[0.14em] text-muted mb-6">
                {t("about.timelineTitle", "Experience & Education")}
              </h3>

              <ol className="relative border-l border-[var(--border-subtle,var(--border-muted))] ml-1.5 pl-6 space-y-7 list-none">
                {experience.map((item, idx) => {
                  const isCurrent =
                    idx === 0 || /present|heden/i.test(item.period);
                  return (
                    <li key={`${item.company}-${item.period}`} className="relative">
                      <span
                        className={`absolute -left-[29px] top-1.5 h-2.5 w-2.5 rounded-full border ${
                          isCurrent
                            ? "bg-accent border-accent"
                            : "bg-background border-border-muted"
                        }`}
                        aria-hidden="true"
                      />
                      <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1">
                        <div>
                          <p className="text-base font-display font-semibold text-foreground leading-snug">
                            {item.role}
                          </p>
                          <p className="text-sm text-primary font-medium mt-0.5">
                            {item.company}
                            {item.location ? (
                              <span className="text-muted font-normal">
                                {" "}
                                · {item.location}
                              </span>
                            ) : null}
                          </p>
                        </div>
                        <span className="font-mono text-xs tabular-nums text-muted shrink-0">
                          {item.period}
                        </span>
                      </div>

                      {item.summary && (
                        <p className="mt-2 text-sm text-muted leading-relaxed max-w-[60ch]">
                          {item.summary}
                        </p>
                      )}

                      {isCurrent &&
                        Array.isArray(item.highlights) &&
                        item.highlights.length > 0 && (
                          <ul className="mt-2.5 space-y-1.5 text-sm text-muted max-w-[60ch] list-none">
                            {item.highlights.slice(0, 3).map((hl) => (
                              <li key={hl} className="flex items-start gap-2">
                                <span
                                  className="text-primary font-mono text-xs mt-1 shrink-0"
                                  aria-hidden="true"
                                >
                                  —
                                </span>
                                <span className="leading-relaxed">{hl}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                    </li>
                  );
                })}
              </ol>

              {/* Education rows */}
              <div className="mt-8 pt-7 border-t border-[var(--border-subtle,var(--border-muted))]">
                <h4 className="font-mono text-xs uppercase tracking-[0.14em] text-muted mb-5">
                  {t("cv.educationTitle", "Education")}
                </h4>
                <ul className="space-y-4 list-none">
                  {education.map((edu) => (
                    <li
                      key={`${edu.institution}-${edu.degree}`}
                      className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1"
                    >
                      <div>
                        <p className="text-sm sm:text-base font-display font-semibold text-foreground">
                          {edu.degree}
                        </p>
                        <p className="text-sm text-muted">
                          {edu.institution}
                          {edu.focus ? ` · ${edu.focus}` : ""}
                        </p>
                      </div>
                      <span className="font-mono text-xs tabular-nums text-primary shrink-0">
                        {edu.period}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Subtle Honors row — NVDOS 2025 Winner */}
            <div className="pt-7 border-t border-[var(--border-subtle,var(--border-muted))]">
              <h3 className="font-mono text-xs uppercase tracking-[0.14em] text-muted mb-4">
                {t("about.honorsTitle", "Honors & Recognition")}
              </h3>
              <ul className="space-y-3 list-none">
                {honors.map((honor) => (
                  <li
                    key={`${honor.title}-${honor.year}`}
                    className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 p-4 rounded-lg bg-surface border border-[var(--border-subtle,var(--border-muted))]"
                  >
                    <div className="flex items-start gap-3">
                      <span
                        className="material-symbols-outlined text-primary text-lg mt-0.5 shrink-0"
                        aria-hidden="true"
                      >
                        emoji_events
                      </span>
                      <div>
                        <p className="text-sm sm:text-base font-display font-semibold text-foreground">
                          {honor.title}
                        </p>
                        <p className="text-xs sm:text-sm text-muted mt-0.5">
                          {honor.organization}
                        </p>
                        {honor.description && (
                          <p className="text-xs sm:text-sm text-muted mt-1.5 leading-relaxed max-w-[56ch]">
                            {honor.description}
                          </p>
                        )}
                      </div>
                    </div>
                    <span className="font-mono text-xs tabular-nums text-primary shrink-0 sm:pl-4">
                      {honor.year}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
