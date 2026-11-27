import React from "react";
import { useTranslation } from "react-i18next";
import skillsData from "../data/skills.json";

interface SkillDomain {
  id: string;
  titleKey: string;
  defaultTitle: string;
  taglineKey: string;
  defaultTagline: string;
  items: string[];
}

const FALLBACK_DOMAINS: SkillDomain[] = [
  {
    id: "cloudIac",
    titleKey: "skills.domains.cloudIac.title",
    defaultTitle: "Cloud & Infrastructure as Code",
    taglineKey: "skills.domains.cloudIac.tagline",
    defaultTagline:
      "Multi-repo Azure foundations, workload identity, and immutable Kubernetes platforms.",
    items: [
      "Microsoft Azure",
      "Container Apps",
      "Key Vault",
      "Entra ID",
      "OIDC Workload Identity",
      "Terraform / OpenTofu",
      "Terragrunt",
      "Kubernetes / Talos",
    ],
  },
  {
    id: "devsecops",
    titleKey: "skills.domains.devsecops.title",
    defaultTitle: "DevSecOps & Supply Chain Security",
    taglineKey: "skills.domains.devsecops.tagline",
    defaultTagline:
      "Shift-left CI/CD gates, pinned dependencies, secret hygiene, and portal hardening.",
    items: [
      "GitHub Actions",
      "Trivy",
      "Checkov",
      "Gitleaks",
      "pip-audit",
      "Dependency Pinning",
      "Secrets Rotation",
      "SSO Hardening",
    ],
  },
  {
    id: "aiInfra",
    titleKey: "skills.domains.aiInfra.title",
    defaultTitle: "AI Infrastructure & LLMOps",
    taglineKey: "skills.domains.aiInfra.tagline",
    defaultTagline:
      "Self-hosted vLLM inference on NVIDIA DGX Spark with quantized models and eval harnesses.",
    items: [
      "vLLM",
      "NVIDIA DGX Spark",
      "NVFP4 / FP8 Quantization",
      "Speculative Decoding",
      "Structured Outputs",
      "RAG",
      "Model Eval Harness",
    ],
  },
  {
    id: "soarSre",
    titleKey: "skills.domains.soarSre.title",
    defaultTitle: "SOAR, SRE & Security Operations",
    taglineKey: "skills.domains.soarSre.tagline",
    defaultTagline:
      "Automated alert enrichment, resilient playbooks, smoke-tested rollouts, and incident rigor.",
    items: [
      "SentinelOne Singularity",
      "SOAR",
      "Threat-Intel Enrichment",
      "Automated Rollback",
      "Smoke Tests",
      "Monitoring",
      "Incident Debriefs",
    ],
  },
  {
    id: "languagesData",
    titleKey: "skills.domains.languagesData.title",
    defaultTitle: "Languages & Data Systems",
    taglineKey: "skills.domains.languagesData.tagline",
    defaultTagline:
      "Backend microservices, async brokers, caching layers, and systems scripting.",
    items: [
      "Python",
      "Django",
      "Rust",
      "Bash",
      "Docker",
      "RabbitMQ",
      "Redis / Valkey",
      "PostgreSQL",
    ],
  },
];

function isSkillDomain(value: unknown): value is SkillDomain {
  return (
    typeof value === "object" &&
    value !== null &&
    "id" in value &&
    "items" in value &&
    Array.isArray((value as SkillDomain).items)
  );
}

function resolveDomains(raw: unknown): SkillDomain[] {
  if (
    typeof raw === "object" &&
    raw !== null &&
    "domains" in raw &&
    Array.isArray((raw as { domains: unknown }).domains)
  ) {
    const domains = (raw as { domains: unknown[] }).domains.filter(
      isSkillDomain,
    );
    if (domains.length > 0) return domains;
  }

  if (Array.isArray(raw)) {
    const domains = raw.filter(isSkillDomain);
    if (domains.length > 0) return domains;
  }

  return FALLBACK_DOMAINS;
}

/**
 * 5-Domain Stack Matrix section.
 * Architectural 1px hairline grid with zero fake proficiency meters or decorative clutter.
 */
const Skills: React.FC = () => {
  const { t } = useTranslation();
  const domains = resolveDomains(skillsData as unknown);

  const safeText = (key: string, fallback: string): string => {
    const value = t(key, fallback);
    return typeof value === "string" ? value : fallback;
  };

  return (
    <section
      id="skills"
      aria-labelledby="skills-heading"
      className="py-20 md:py-28 border-t border-[var(--border-subtle,var(--border-muted))] bg-background relative"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className="max-w-2xl mb-12 md:mb-16">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-primary mb-2.5">
            {t("skills.eyebrow", "03 · Technical Stack")}
          </p>
          <h2
            id="skills-heading"
            className="text-3xl sm:text-4xl font-display font-bold tracking-[-0.02em] text-foreground normal-case"
          >
            {t("skills.title", "Systems & Tooling")}
          </h2>
          <p className="mt-3 text-base text-muted leading-relaxed max-w-[60ch]">
            {t(
              "skills.subtitle",
              "Core technologies operated across cloud infrastructure, supply-chain security, self-hosted LLM inference, and security operations.",
            )}
          </p>
        </div>

        {/* 1px Architectural Hairline 5-Domain Matrix */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-px bg-[var(--border-subtle,var(--border-muted))] border border-[var(--border-subtle,var(--border-muted))] rounded-lg overflow-hidden">
          {domains.map((domain, index) => {
            const indexLabel = String(index + 1).padStart(2, "0");
            const isTopRow = index < 2;
            const isLastOddOnMedium =
              domains.length % 2 === 1 && index === domains.length - 1;

            const spanClass = isTopRow
              ? "lg:col-span-3"
              : isLastOddOnMedium
                ? "md:col-span-2 lg:col-span-2"
                : "lg:col-span-2";

            const title = safeText(
              domain.titleKey || `skills.domains.${domain.id}.title`,
              domain.defaultTitle || domain.id,
            );
            const tagline = safeText(
              domain.taglineKey || `skills.domains.${domain.id}.tagline`,
              domain.defaultTagline || "",
            );

            return (
              <div
                key={domain.id}
                className={`${spanClass} bg-surface p-6 sm:p-7 flex flex-col justify-between transition-colors hover:bg-surface-raised/60`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 font-mono text-[11px] tabular-nums">
                    <span className="text-primary font-semibold tracking-wider">
                      {indexLabel}
                    </span>
                    <span className="text-muted">
                      {String(domain.items.length).padStart(2, "0")}
                    </span>
                  </div>

                  <h3 className="mt-3 text-lg font-display font-semibold text-foreground tracking-tight normal-case">
                    {title}
                  </h3>

                  {tagline && (
                    <p className="mt-1.5 text-sm text-muted leading-relaxed">
                      {tagline}
                    </p>
                  )}
                </div>

                <ul
                  className="mt-6 flex flex-wrap gap-1.5 list-none"
                  aria-label={title}
                >
                  {domain.items.map((item) => (
                    <li
                      key={item}
                      className="px-2.5 py-1 text-xs font-mono text-foreground/90 bg-background/75 border border-[var(--border-subtle,var(--border-muted))] rounded hover:border-primary/60 hover:text-primary transition-colors cursor-default"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Skills;
