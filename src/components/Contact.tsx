import React, { useState, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import { ContactForm } from "../types";

const GithubIcon = FaGithub as React.ComponentType<{
  size?: number;
  "aria-hidden"?: boolean;
}>;
const LinkedinIcon = FaLinkedin as React.ComponentType<{
  size?: number;
  "aria-hidden"?: boolean;
}>;

const DEFAULT_EMAIL = "mukizamaximus08@gmail.com";

/**
 * Editorial 2-column Contact section.
 * Preserves the real VITE_CONTACT_ENDPOINT JSON POST / mailto fallback flow with honest
 * confirmation and one-click email copy.
 */
const Contact: React.FC = () => {
  const { t } = useTranslation();
  const contactEmail = t("contact.emailAddress", DEFAULT_EMAIL);
  const contactEndpoint = (
    import.meta.env.VITE_CONTACT_ENDPOINT as string | undefined
  )?.trim();

  const [formData, setFormData] = useState<ContactForm>({
    name: "",
    email: "",
    message: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitMode, setSubmitMode] = useState<"endpoint" | "mailto">("mailto");
  const [lastMailtoUrl, setLastMailtoUrl] = useState<string | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopyEmail = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(contactEmail);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = contactEmail;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "absolute";
        textarea.style.left = "-9999px";
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }
      setCopiedEmail(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedEmail(false);
        copyTimerRef.current = null;
      }, 2500);
    } catch {
      // Clipboard blocked — direct mailto link remains available
    }
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!formData.name.trim()) {
      newErrors.name = t("contact.errors.nameRequired", "Name is required.");
    }
    if (!formData.message.trim()) {
      newErrors.message = t(
        "contact.errors.messageRequired",
        "Message is required.",
      );
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim()) {
      newErrors.email = t("contact.errors.emailRequired", "Email is required.");
    } else if (!emailRegex.test(formData.email)) {
      newErrors.email = t(
        "contact.errors.emailInvalid",
        "Please enter a valid email address.",
      );
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev: ContactForm) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
    if (submitError) {
      setSubmitError(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitError(null);

    if (contactEndpoint) {
      setIsSubmitting(true);
      try {
        const response = await fetch(contactEndpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            name: formData.name.trim(),
            email: formData.email.trim(),
            message: formData.message.trim(),
          }),
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        setSubmitMode("endpoint");
        setLastMailtoUrl(null);
        setSubmitSuccess(true);
        setFormData({ name: "", email: "", message: "" });
        setErrors({});
      } catch {
        setSubmitError(
          t(
            "contact.errors.submitFailed",
            "Could not send your message right now. Please try again or email me directly.",
          ),
        );
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    const trimmedName = formData.name.trim();
    const trimmedEmail = formData.email.trim();
    const trimmedMessage = formData.message.trim();
    const subject = encodeURIComponent(
      `Portfolio Inquiry — ${trimmedName}`,
    );
    const body = encodeURIComponent(
      `Name: ${trimmedName}\nEmail: ${trimmedEmail}\n\n${trimmedMessage}`,
    );
    const mailtoUrl = `mailto:${contactEmail}?subject=${subject}&body=${body}`;

    setLastMailtoUrl(mailtoUrl);
    setSubmitMode("mailto");
    setSubmitSuccess(true);
    setFormData({ name: "", email: "", message: "" });
    setErrors({});

    window.location.href = mailtoUrl;
  };

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="py-20 md:py-28 border-t border-[var(--border-subtle,var(--border-muted))] bg-background relative"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className="max-w-2xl mb-12 md:mb-16">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-primary mb-2.5">
            {t("contact.eyebrow", "06 · Contact")}
          </p>
          <h2
            id="contact-heading"
            className="text-3xl sm:text-4xl font-display font-bold tracking-[-0.02em] text-foreground normal-case"
          >
            {t("contact.title", "Let's Connect")}
          </h2>
          <p className="mt-3 text-base text-muted leading-relaxed max-w-[60ch]">
            {t(
              "contact.subtitle",
              "Open to technical collaborations, architecture discussions, and security engineering networking.",
            )}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left column — current status + direct channels */}
          <div className="lg:col-span-5 space-y-6">
            {/* Status banner */}
            <div className="bg-surface border border-[var(--border-subtle,var(--border-muted))] rounded-lg p-6">
              <div className="inline-flex items-center gap-2 mb-3">
                <span
                  className="h-2 w-2 rounded-full bg-accent shrink-0"
                  aria-hidden="true"
                />
                <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-primary font-medium">
                  {t(
                    "contact.statusBadge",
                    "VanRoey · University West MSc",
                  )}
                </span>
              </div>

              <h3 className="text-base sm:text-lg font-display font-semibold text-foreground leading-snug normal-case">
                {t(
                  "contact.statusTitle",
                  "DevSecOps & AI Infrastructure Engineer @ VanRoey · MSc Cybersecurity @ University West",
                )}
              </h3>
              <p className="mt-2.5 text-sm text-muted leading-relaxed">
                {t(
                  "contact.statusNote",
                  "Open to technical collaborations, architecture discussions, and engineering networking. Based in Vorselaar, Flemish Region, Belgium.",
                )}
              </p>
            </div>

            {/* Direct channels hairline list */}
            <div className="bg-surface border border-[var(--border-subtle,var(--border-muted))] rounded-lg divide-y divide-[var(--border-subtle,var(--border-muted))]">
              {/* Email + one-click Copy */}
              <div className="p-4 flex items-center justify-between gap-2">
                <a
                  href={`mailto:${contactEmail}`}
                  className="min-h-[44px] flex-1 min-w-0 flex items-center gap-3 px-1 rounded-md group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <span
                    className="material-symbols-outlined text-lg text-primary shrink-0"
                    aria-hidden="true"
                  >
                    mail
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-mono uppercase tracking-wider text-muted">
                      {t("contact.emailLabel", "Email")}
                    </p>
                    <p className="text-sm font-medium text-foreground group-hover:text-primary transition-colors truncate">
                      {contactEmail}
                    </p>
                  </div>
                </a>

                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="min-h-[44px] min-w-[44px] px-3 inline-flex items-center justify-center gap-1.5 rounded-md bg-background border border-[var(--border-subtle,var(--border-muted))] text-xs font-mono text-foreground hover:border-primary/60 hover:text-primary transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  aria-label={
                    copiedEmail
                      ? t("contact.copied", "Copied!")
                      : t("contact.copyEmail", "Copy Email")
                  }
                >
                  <span
                    className="material-symbols-outlined text-base"
                    aria-hidden="true"
                  >
                    {copiedEmail ? "check" : "content_copy"}
                  </span>
                  <span className="hidden sm:inline">
                    {copiedEmail
                      ? t("contact.copied", "Copied!")
                      : t("contact.copyEmail", "Copy")}
                  </span>
                </button>
              </div>

              {/* LinkedIn */}
              <div className="p-4">
                <a
                  href="https://www.linkedin.com/in/maximus-mukiza/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] flex items-center justify-between gap-3 px-1 rounded-md group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-primary shrink-0">
                      <LinkedinIcon size={18} aria-hidden={true} />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-mono uppercase tracking-wider text-muted">
                        LinkedIn
                      </p>
                      <p className="text-sm font-medium text-foreground group-hover:text-primary transition-colors truncate">
                        linkedin.com/in/maximus-mukiza
                      </p>
                    </div>
                  </div>
                  <span
                    className="material-symbols-outlined text-base text-muted group-hover:text-primary shrink-0"
                    aria-hidden="true"
                  >
                    arrow_outward
                  </span>
                </a>
              </div>

              {/* GitHub */}
              <div className="p-4">
                <a
                  href="https://github.com/Grambot-ops"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] flex items-center justify-between gap-3 px-1 rounded-md group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-primary shrink-0">
                      <GithubIcon size={18} aria-hidden={true} />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-mono uppercase tracking-wider text-muted">
                        GitHub
                      </p>
                      <p className="text-sm font-medium text-foreground group-hover:text-primary transition-colors truncate">
                        github.com/Grambot-ops
                      </p>
                    </div>
                  </div>
                  <span
                    className="material-symbols-outlined text-base text-muted group-hover:text-primary shrink-0"
                    aria-hidden="true"
                  >
                    arrow_outward
                  </span>
                </a>
              </div>

              {/* Location */}
              <div className="p-4">
                <div className="min-h-[44px] flex items-center gap-3 px-1">
                  <span
                    className="material-symbols-outlined text-lg text-muted shrink-0"
                    aria-hidden="true"
                  >
                    location_on
                  </span>
                  <div>
                    <p className="text-xs font-mono uppercase tracking-wider text-muted">
                      {t("contact.locationLabel", "Location")}
                    </p>
                    <p className="text-sm text-foreground">
                      {t(
                        "contact.locationValue",
                        "Vorselaar, Flemish Region, Belgium",
                      )}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right column — contact form */}
          <div className="lg:col-span-7 bg-surface border border-[var(--border-subtle,var(--border-muted))] rounded-lg p-6 sm:p-8">
            <div aria-live="polite">
              {submitSuccess ? (
                <div
                  className="flex flex-col items-center justify-center py-10 text-center"
                  role="status"
                >
                  <span
                    className="material-symbols-outlined text-primary text-4xl mb-4"
                    aria-hidden="true"
                  >
                    check_circle
                  </span>
                  <h3 className="text-foreground font-display font-semibold text-xl mb-2 normal-case">
                    {t("contact.successTitle", "Message Ready")}
                  </h3>
                  <p className="text-muted text-sm mb-6 max-w-md leading-relaxed">
                    {submitMode === "endpoint"
                      ? t(
                          "contact.successDesc",
                          "Thanks for reaching out — I will get back to you soon.",
                        )
                      : t(
                          "contact.mailtoNote",
                          "Your email client has been opened with your message pre-filled — or copy my email address directly below.",
                        )}
                  </p>

                  <div className="flex flex-wrap items-center justify-center gap-3 mb-5">
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-primary text-white dark:text-black font-medium text-sm hover:bg-primary-dark transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
                    >
                      <span
                        className="material-symbols-outlined text-base"
                        aria-hidden="true"
                      >
                        {copiedEmail ? "check" : "content_copy"}
                      </span>
                      <span>
                        {copiedEmail
                          ? t("contact.copied", "Copied!")
                          : `${t("contact.copyEmail", "Copy Email")} (${contactEmail})`}
                      </span>
                    </button>

                    {lastMailtoUrl && (
                      <a
                        href={lastMailtoUrl}
                        className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-background border border-[var(--border-subtle,var(--border-muted))] text-foreground text-sm font-medium hover:border-primary/60 hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                      >
                        <span
                          className="material-symbols-outlined text-base"
                          aria-hidden="true"
                        >
                          mail
                        </span>
                        <span>
                          {t("contact.openEmailClient", "Open Email Client")}
                        </span>
                      </a>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => setSubmitSuccess(false)}
                    className="min-h-[44px] text-primary text-sm font-medium hover:underline px-3 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    {t("contact.sendAnother", "Send another message")}
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  className="space-y-5"
                  noValidate
                >
                  <h3 className="text-foreground font-display font-semibold text-lg normal-case">
                    {t("contact.formTitle", "Send a Message")}
                  </h3>

                  {submitError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 p-3.5 rounded-md border border-red-700/40 dark:border-red-400/40 bg-red-700/5 dark:bg-red-400/10 text-red-700 dark:text-red-400 text-xs"
                    >
                      <span
                        className="material-symbols-outlined text-base shrink-0"
                        aria-hidden="true"
                      >
                        error
                      </span>
                      <span>{submitError}</span>
                    </div>
                  )}

                  <div className="grid sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-xs font-mono uppercase tracking-wider text-foreground mb-2"
                      >
                        {t("contact.nameLabel", "Your Name")}{" "}
                        <span className="text-primary" aria-hidden="true">
                          *
                        </span>
                      </label>
                      <input
                        id="contact-name"
                        name="name"
                        autoComplete="name"
                        value={formData.name}
                        onChange={handleChange}
                        type="text"
                        required
                        aria-invalid={!!errors.name}
                        aria-describedby={
                          errors.name ? "contact-name-error" : undefined
                        }
                        placeholder={t("contact.namePlaceholder", "Jane Smith")}
                        className={`w-full min-h-[44px] bg-background border text-foreground rounded-md px-3.5 py-2.5 text-sm placeholder:text-muted/80 focus:ring-2 transition-colors focus-visible:outline-none ${
                          errors.name
                            ? "border-red-700 dark:border-red-400 focus:border-red-700 dark:focus:border-red-400 focus:ring-red-500/20"
                            : "border-border-muted focus:border-primary focus:ring-primary/20"
                        }`}
                      />
                      {errors.name && (
                        <span
                          id="contact-name-error"
                          className="text-red-700 dark:text-red-400 text-xs mt-1.5 block"
                          role="alert"
                        >
                          {errors.name}
                        </span>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-xs font-mono uppercase tracking-wider text-foreground mb-2"
                      >
                        {t("contact.emailLabel", "Email Address")}{" "}
                        <span className="text-primary" aria-hidden="true">
                          *
                        </span>
                      </label>
                      <input
                        id="contact-email"
                        name="email"
                        autoComplete="email"
                        value={formData.email}
                        onChange={handleChange}
                        type="email"
                        required
                        aria-invalid={!!errors.email}
                        aria-describedby={
                          errors.email ? "contact-email-error" : undefined
                        }
                        placeholder={t(
                          "contact.emailPlaceholder",
                          "jane@company.com",
                        )}
                        className={`w-full min-h-[44px] bg-background border text-foreground rounded-md px-3.5 py-2.5 text-sm placeholder:text-muted/80 focus:ring-2 transition-colors focus-visible:outline-none ${
                          errors.email
                            ? "border-red-700 dark:border-red-400 focus:border-red-700 dark:focus:border-red-400 focus:ring-red-500/20"
                            : "border-border-muted focus:border-primary focus:ring-primary/20"
                        }`}
                      />
                      {errors.email && (
                        <span
                          id="contact-email-error"
                          className="text-red-700 dark:text-red-400 text-xs mt-1.5 block"
                          role="alert"
                        >
                          {errors.email}
                        </span>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-xs font-mono uppercase tracking-wider text-foreground mb-2"
                    >
                      {t("contact.messageLabel", "Message")}{" "}
                      <span className="text-primary" aria-hidden="true">
                        *
                      </span>
                    </label>
                    <textarea
                      id="contact-message"
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      required
                      rows={5}
                      aria-invalid={!!errors.message}
                      aria-describedby={
                        errors.message ? "contact-message-error" : undefined
                      }
                      placeholder={t(
                        "contact.messagePlaceholder",
                        "Share details about a collaboration, architecture topic, or project...",
                      )}
                      className={`w-full bg-background border text-foreground rounded-md px-3.5 py-2.5 text-sm placeholder:text-muted/80 focus:ring-2 transition-colors focus-visible:outline-none resize-y ${
                        errors.message
                          ? "border-red-700 dark:border-red-400 focus:border-red-700 dark:focus:border-red-400 focus:ring-red-500/20"
                          : "border-border-muted focus:border-primary focus:ring-primary/20"
                      }`}
                    />
                    {errors.message && (
                      <span
                        id="contact-message-error"
                        className="text-red-700 dark:text-red-400 text-xs mt-1.5 block"
                        role="alert"
                      >
                        {errors.message}
                      </span>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full min-h-[44px] bg-primary text-white dark:text-black font-medium py-3 rounded-md hover:bg-primary-dark transition-colors inline-flex items-center justify-center gap-2 text-sm disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
                  >
                    {isSubmitting ? (
                      <>
                        <span
                          className="w-4 h-4 border-2 border-white/30 border-t-white dark:border-black/30 dark:border-t-black rounded-full animate-spin"
                          aria-hidden="true"
                        />
                        <span>{t("contact.sending", "Sending...")}</span>
                      </>
                    ) : (
                      <>
                        <span>{t("contact.sendButton", "Send Message")}</span>
                        <span
                          className="material-symbols-outlined text-base"
                          aria-hidden="true"
                        >
                          send
                        </span>
                      </>
                    )}
                  </button>

                  <p className="text-center text-xs text-muted">
                    {t("contact.preferEmail", "Prefer to email directly?")}{" "}
                    <a
                      href={`mailto:${contactEmail}`}
                      className="text-primary hover:underline rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    >
                      {contactEmail}
                    </a>
                  </p>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
