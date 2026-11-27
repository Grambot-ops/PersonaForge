import React from "react";
import { useTranslation } from "react-i18next";
import {
  FaAws,
  FaDocker,
  FaNetworkWired,
  FaPython,
  FaJenkins,
  FaGitAlt,
  FaLock,
  FaSkullCrossbones,
  FaBug,
  FaEye,
  FaShareAlt,
  FaShieldAlt,
  FaProjectDiagram,
  FaTerminal,
} from "react-icons/fa";
import {
  SiLinux,
  SiProxmox,
  SiFastapi,
  SiRabbitmq,
  SiRedis,
  SiRust,
  SiTerraform,
  SiGithubactions,
  SiKubernetes,
} from "react-icons/si";
import { VscAzure } from "react-icons/vsc";
import skillsData from "../data/skills.json";

const SkillIcon: React.FC<{ id: string; className?: string }> = ({
  id,
  className,
}) => {
  const props = { className, "aria-hidden": true as const };
  switch (id) {
    case "aws":
      return <FaAws {...props} />;
    case "azure":
      return <VscAzure {...props} />;
    case "proxmox":
      return <SiProxmox {...props} />;
    case "linux":
      return <SiLinux {...props} />;
    case "docker":
      return <FaDocker {...props} />;
    case "fastapi":
      return <SiFastapi {...props} />;
    case "rabbitmq":
      return <SiRabbitmq {...props} />;
    case "redis":
      return <SiRedis {...props} />;
    case "sentinelone":
      return <FaShieldAlt {...props} />;
    case "misp":
      return <FaShareAlt {...props} />;
    case "haproxy":
      return <FaNetworkWired {...props} />;
    case "network":
      return <FaNetworkWired {...props} />;
    case "siem":
      return <FaEye {...props} />;
    case "thehive":
      return <FaBug {...props} />;
    case "threat":
      return <FaSkullCrossbones {...props} />;
    case "stix":
      return <FaProjectDiagram {...props} />;
    case "zerotrust":
      return <FaLock {...props} />;
    case "python":
      return <FaPython {...props} />;
    case "bash":
      return <FaTerminal {...props} />;
    case "jenkins":
      return <FaJenkins {...props} />;
    case "rust":
      return <SiRust {...props} />;
    case "iac":
      return <SiTerraform {...props} />;
    case "gitops":
      return <FaGitAlt {...props} />;
    case "githubactions":
      return <SiGithubactions {...props} />;
    case "container":
      return <SiKubernetes {...props} />;
    default:
      return <FaShieldAlt {...props} />;
  }
};

const getIconColorClass = (id: string) => {
  switch (id) {
    case "aws":
      return "group-hover:text-[#FF9900]";
    case "azure":
      return "group-hover:text-[#0089D6]";
    case "proxmox":
      return "group-hover:text-[#E74C3C]";
    case "linux":
      return "group-hover:text-[#D97706] dark:group-hover:text-[#FFCC00]";
    case "docker":
      return "group-hover:text-[#2496ED]";
    case "fastapi":
      return "group-hover:text-[#009688]";
    case "rabbitmq":
      return "group-hover:text-[#FF6600]";
    case "redis":
      return "group-hover:text-[#DC382D]";
    case "sentinelone":
      return "group-hover:text-[#000000] dark:group-hover:text-[#FFFFFF]";
    case "misp":
      return "group-hover:text-[#2572B4]";
    case "haproxy":
      return "group-hover:text-[#0092C8]";
    case "network":
      return "group-hover:text-[#1ABC9C]";
    case "siem":
      return "group-hover:text-[#00A9E0]";
    case "thehive":
      return "group-hover:text-[#D97706] dark:group-hover:text-[#F39C12]";
    case "threat":
      return "group-hover:text-[#E74C3C]";
    case "stix":
      return "group-hover:text-[#34495E] dark:group-hover:text-[#94A3B8]";
    case "zerotrust":
      return "group-hover:text-[#16A34A] dark:group-hover:text-[#2ECC71]";
    case "python":
      return "group-hover:text-[#3776AB]";
    case "bash":
      return "group-hover:text-[#4EAA25]";
    case "jenkins":
      return "group-hover:text-[#D24939]";
    case "rust":
      return "group-hover:text-[#E45B25]";
    case "iac":
      return "group-hover:text-[#7B42BC]";
    case "gitops":
      return "group-hover:text-[#F05032]";
    case "githubactions":
      return "group-hover:text-[#2088FF]";
    case "container":
      return "group-hover:text-[#326CE5]";
    default:
      return "group-hover:text-primary";
  }
};

interface Skill {
  id: string;
  label: string;
  proficiency: number;
  category: string;
}

/** Category order and display configuration. Labels map to translation keys. */
const CATEGORY_MAP: Record<
  string,
  { key: string; icon: string; color: string }
> = {
  "Cloud Platforms": {
    key: "skills.catCloud",
    icon: "cloud",
    color: "text-primary",
  },
  "SRE & DevSecOps": {
    key: "skills.catSreDevSecOps",
    icon: "hub",
    color: "text-primary",
  },
  "Security & Monitoring": {
    key: "skills.catSecurity",
    icon: "shield",
    color: "text-primary",
  },
  "Programming & Automation": {
    key: "skills.catAutomation",
    icon: "code",
    color: "text-primary",
  },
  "SRE & Infrastructure": {
    key: "skills.catSreInfra",
    icon: "account_tree",
    color: "text-primary",
  },
};

const CATEGORY_ORDER = Object.keys(CATEGORY_MAP);

/**
 * Skills section.
 * Features:
 * - A tech highlights strip (cloud providers + Linux)
 * - Grouped skill badge columns per category, fully localized.
 */
const Skills: React.FC = () => {
  const { t } = useTranslation();
  const skills: Skill[] = skillsData;

  /** Group skills by category, preserving defined order. */
  const grouped = CATEGORY_ORDER.reduce<Record<string, Skill[]>>((acc, cat) => {
    acc[cat] = skills.filter((s) => s.category === cat);
    return acc;
  }, {});

  const visibleCategories = CATEGORY_ORDER.filter(
    (category) => (grouped[category]?.length ?? 0) > 0,
  );

  return (
    <section
      className="py-16 md:py-24 border-y border-border bg-transparent relative z-20 overflow-hidden"
      id="skills"
      aria-labelledby="skills-heading"
    >
      {/* Background Decorative Element */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/5 rounded-full blur-[120px] pointer-events-none"
        aria-hidden="true"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-8">
          <div className="max-w-2xl">
            <h2
              id="skills-heading"
              className="text-3xl md:text-4xl font-display font-bold text-foreground mb-4 tracking-tight"
            >
              {t("skills.title", "Technology Stack")}
            </h2>
            <p className="text-muted text-base leading-relaxed">
              {t(
                "skills.intro",
                "A comprehensive overview of the tools and platforms I leverage to build secure, scalable, and automated infrastructure.",
              )}
            </p>
          </div>

          {/* Tech highlights strip */}
          <div
            className="flex items-center gap-6 bg-surface/50 backdrop-blur-md border border-border-muted px-6 py-4 rounded-2xl shadow-card overflow-x-auto no-scrollbar"
            role="list"
            aria-label={t("skills.catCloud", "Cloud Platforms")}
          >
            <div
              className="flex items-center gap-3 text-sm font-semibold text-foreground flex-shrink-0"
              role="listitem"
            >
              <FaAws className="text-2xl text-[#FF9900]" aria-hidden="true" />
              <span>AWS</span>
            </div>
            <div className="h-4 w-px bg-border-muted" aria-hidden="true" />
            <div
              className="flex items-center gap-3 text-sm font-semibold text-foreground flex-shrink-0"
              role="listitem"
            >
              <VscAzure
                className="text-2xl text-[#0089D6]"
                aria-hidden="true"
              />
              <span>Azure</span>
            </div>
            <div className="h-4 w-px bg-border-muted" aria-hidden="true" />
            <div
              className="flex items-center gap-3 text-sm font-semibold text-foreground flex-shrink-0"
              role="listitem"
            >
              <SiLinux className="text-2xl text-muted" aria-hidden="true" />
              <span>Linux</span>
            </div>
          </div>
        </div>

        {/* Bento Grid layout */}
        <div className="grid grid-cols-1 md:grid-cols-6 lg:grid-cols-12 gap-6">
          {visibleCategories.map((category, index) => {
            const config = CATEGORY_MAP[category];
            const categorySkills = grouped[category];

            // Balanced 2x2 grid if consolidated to 4 categories; 6+6 / 4+4+4 for 5 categories
            const isWide =
              visibleCategories.length === 4 ||
              category === "SRE & DevSecOps" ||
              category === "Cloud Platforms";
            const gridClass = isWide
              ? "md:col-span-3 lg:col-span-6"
              : "md:col-span-2 lg:col-span-4";

            return (
              <div
                key={category}
                className={`bento-card ${gridClass} group animate-enter relative overflow-hidden`}
                style={{ animationDelay: `${index * 100}ms` }}
              >
                {/* Subtle Carbon Texture on hover */}
                <div
                  className="absolute inset-0 bg-carbon opacity-0 group-hover:opacity-[0.03] transition-opacity pointer-events-none"
                  aria-hidden="true"
                />
                <div>
                  {/* Category header */}
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 rounded-xl bg-surface-raised border border-border-muted flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                      <span
                        className={`material-symbols-outlined text-xl ${config.color}`}
                        aria-hidden="true"
                      >
                        {config.icon}
                      </span>
                    </div>
                    <h3 className="text-[10px] font-mono font-bold text-foreground uppercase tracking-widest">
                      {t(config.key, category)}
                    </h3>
                  </div>

                  {/* Skill list */}
                  <div className="flex flex-wrap gap-2 mt-auto">
                    {categorySkills.map((skill) => (
                      <div
                        key={skill.id}
                        className="flex items-center gap-2 px-3 py-2 bg-background/50 border border-border-muted rounded-lg text-xs font-sans text-muted font-medium hover:border-primary/40 hover:bg-primary/5 hover:text-foreground transition-all cursor-default group"
                        title={`${skill.label} - ${skill.proficiency}%`}
                      >
                        <SkillIcon
                          id={skill.id}
                          className={`text-sm flex-shrink-0 text-muted ${getIconColorClass(skill.id)}`}
                        />
                        <span>{skill.label}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Progress-like decorative bar at bottom */}
                <div
                  className="mt-6 w-full h-1 bg-border-muted rounded-full overflow-hidden"
                  aria-hidden="true"
                >
                  <div
                    className={`h-full opacity-20 ${config.color.replace("text-", "bg-")}`}
                    style={{ width: "100%" }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Skills;
