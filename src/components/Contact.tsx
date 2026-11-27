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
 * Contact section.
 * Features: 2-column layout with availability & social links on the left and a
 * genuine contact form on the right (POSTs to VITE_CONTACT_ENDPOINT when configured,
 * or opens a formatted mailto: draft + one-click copy email fallback so no message is dropped).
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
      newErrors.name = t(
        "contact.errors.nameRequired",
        t("contact.errorName", "Name is required."),
      );
    }
    if (!formData.message.trim()) {
      newErrors.message = t(
        "contact.errors.messageRequired",
        t("contact.errorMessageRequired", "Message is required."),
      );
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim()) {
      newErrors.email = t(
        "contact.errors.emailRequired",
        t("contact.errorEmailRequired", "Email is required."),
      );
    } else if (!emailRegex.test(formData.email)) {
      newErrors.email = t(
        "contact.errors.emailInvalid",
        t("contact.errorEmailInvalid", "Please enter a valid email address."),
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
            t(
              "contact.submitError",
              "Could not send your message right now. Please try again or email me directly.",
            ),
          ),
        );
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    // No backend endpoint configured: open pre-filled email client & confirm honestly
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

  const socialLinks = [
    {
      id: "github" as const,
      label: t("cv.github", "GitHub"),
      href: "https://github.com/Grambot-ops",
      sub: "Grambot-ops",
    },
    {
      id: "linkedin" as const,
      label: t("cv.linkedin", "LinkedIn"),
      href: "https://linkedin.com/in/maximus-mukiza-1523a5297",
      sub: "maximus-mukiza",
    },
    {
      id: "location" as const,
      label: t("contact.locationLabel", "Location"),
      href: null,
      materialIcon: "location_on",
      sub: t("contact.locationValue", "Belgium · Hybrid / Remote"),
    },
  ];

  return (
    <section
      className="py-16 md:py-24 bg-background relative"
      id="contact"
      aria-labelledby="contact-heading"
    >
      {/* Background accent */}
      <div
        className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-primary/[0.05] rounded-full blur-[140px] pointer-events-none"
        aria-hidden="true"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section header */}
        <div className="mb-12">
          <h2
            id="contact-heading"
            className="text-2xl md:text-3xl lg:text-4xl font-display font-bold text-foreground mb-2"
          >
            {t("contact.heading", "Let's Work Together")}
          </h2>
          <p className="text-muted text-sm max-w-lg">
            {t(
              "contact.intro",
              "Looking for a Cloud Engineer or DevSecOps specialist who ships to production? Fill out the form below or email me directly.",
            )}
          </p>
        </div>

        {/* 2-column layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16">
          {/* ── Left column — availability + social + direct email ─────────── */}
          <div className="space-y-6">
            {/* Availability status card */}
            <div className="bg-surface border border-border-muted rounded-2xl p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-5">
                <span
                  className="w-2 h-2 bg-primary rounded-full animate-pulse-soft"
                  aria-hidden="true"
                />
                <span className="text-primary text-sm font-semibold">
                  {t("contact.availabilityBadge", "Available · June 2026")}
                </span>
              </div>

              <h3 className="text-lg font-display font-bold text-foreground mb-2">
                {t(
                  "contact.availabilityTitle",
                  "Open to Cloud Engineering, SRE & DevSecOps roles",
                )}
              </h3>
              <p className="text-muted text-sm leading-relaxed">
                {t(
                  "contact.availabilityNote",
                  "Based in Belgium — open to hybrid and remote positions across Europe. Graduating Bachelor IT · Thomas More.",
                )}
              </p>
            </div>

            {/* Social links list */}
            <div className="bg-surface border border-border-muted rounded-2xl p-6 shadow-sm">
              <h3 className="text-sm font-semibold text-muted uppercase tracking-wider mb-5">
                {t("contact.findMeOnline", "Find Me Online")}
              </h3>
              <ul className="space-y-3 list-none">
                {socialLinks.map((link) => (
                  <li key={link.id}>
                    {link.href ? (
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[44px] flex items-center gap-3 py-1 group rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                      >
                        <span className="w-10 h-10 flex items-center justify-center rounded-lg bg-primary/10 border border-primary/20 text-primary group-hover:bg-primary group-hover:text-white dark:group-hover:text-black transition-all flex-shrink-0">
                          {link.id === "github" ? (
                            <GithubIcon size={16} aria-hidden={true} />
                          ) : (
                            <LinkedinIcon size={16} aria-hidden={true} />
                          )}
                        </span>
                        <div>
                          <p className="text-foreground font-medium text-sm group-hover:text-primary transition-colors">
                            {link.label}
                          </p>
                          <p className="text-muted text-xs">{link.sub}</p>
                        </div>
                      </a>
                    ) : (
                      <div className="min-h-[44px] flex items-center gap-3 py-1">
                        <span className="w-10 h-10 flex items-center justify-center rounded-lg bg-surface-raised border border-border-muted text-muted flex-shrink-0">
                          <span
                            className="material-symbols-outlined text-base"
                            aria-hidden="true"
                          >
                            {link.materialIcon}
                          </span>
                        </span>
                        <div>
                          <p className="text-foreground font-medium text-sm">
                            {link.label}
                          </p>
                          <p className="text-muted text-xs">{link.sub}</p>
                        </div>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </div>

            {/* Direct email card + quick copy button */}
            <div className="flex items-center gap-2 w-full bg-surface border border-border-muted rounded-2xl px-4 py-3 hover:border-primary/40 transition-all shadow-sm">
              <a
                href={`mailto:${contactEmail}`}
                className="min-h-[44px] flex-1 min-w-0 flex items-center gap-3 px-2 py-1 rounded-xl group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <span className="w-10 h-10 flex items-center justify-center rounded-lg bg-primary/10 border border-primary/20 text-primary group-hover:bg-primary group-hover:text-white dark:group-hover:text-black transition-all flex-shrink-0">
                  <span
                    className="material-symbols-outlined text-base"
                    aria-hidden="true"
                  >
                    mail
                  </span>
                </span>
                <div className="min-w-0">
                  <p className="text-foreground font-medium text-sm group-hover:text-primary transition-colors">
                    {t("contact.emailLabel", "Email")}
                  </p>
                  <p className="text-muted text-xs truncate">{contactEmail}</p>
                </div>
              </a>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="min-h-[44px] min-w-[44px] px-3 inline-flex items-center justify-center gap-1.5 rounded-xl bg-surface-raised border border-border-muted text-xs font-medium text-foreground hover:border-primary/40 hover:text-primary transition-all flex-shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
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
                    : t("contact.copyEmail", "Copy Email")}
                </span>
              </button>
            </div>
          </div>

          {/* ── Right column — contact form ──────────────────── */}
          <div className="bg-surface border border-border-muted rounded-2xl p-6 md:p-8 shadow-sm">
            <div aria-live="polite">
              {submitSuccess ? (
                /* Honest confirmation state */
                <div
                  className="flex flex-col items-center justify-center py-12 text-center animate-fadeIn"
                  role="status"
                >
                  <div className="w-16 h-16 bg-primary/10 border border-primary/30 rounded-full flex items-center justify-center mb-5">
                    <span
                      className="material-symbols-outlined text-primary text-3xl"
                      aria-hidden="true"
                    >
                      check_circle
                    </span>
                  </div>
                  <h3 className="text-foreground font-display font-bold text-xl mb-2">
                    {t("contact.successTitle", "Message Ready")}
                  </h3>
                  <p className="text-muted text-sm mb-6 max-w-md leading-relaxed">
                    {submitMode === "endpoint"
                      ? t(
                          "contact.successDesc",
                          t(
                            "contact.successMessage",
                            "Thanks for reaching out — I'll get back to you soon.",
                          ),
                        )
                      : t(
                          "contact.mailtoNote",
                          "Your email client has been opened — or copy my email directly below so nothing gets lost.",
                        )}
                  </p>

                  <div className="flex flex-wrap items-center justify-center gap-3 mb-6">
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary text-white dark:text-black font-semibold text-sm hover:bg-primary-dark transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
                    >
                      <span
                        className="material-symbols-outlined text-base"
                        aria-hidden="true"
                      >
                        {copiedEmail ? "check" : "content_copy"}
                      </span>
                      {copiedEmail
                        ? t("contact.copied", "Copied!")
                        : `${t("contact.copyEmail", "Copy Email")} (${contactEmail})`}
                    </button>

                    {lastMailtoUrl && (
                      <a
                        href={lastMailtoUrl}
                        className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-surface-raised border border-border-muted text-foreground text-sm font-medium hover:border-primary/40 hover:text-primary transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                      >
                        <span
                          className="material-symbols-outlined text-base"
                          aria-hidden="true"
                        >
                          mail
                        </span>
                        {t("contact.openEmailClient", "Open Email Client")}
                      </a>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => setSubmitSuccess(false)}
                    className="min-h-[44px] text-primary text-sm font-medium hover:underline decoration-dashed px-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    {t("contact.sendAnother", "Send another message")}
                  </button>
                </div>
              ) : (
                /* Form */
                <form
                  onSubmit={handleSubmit}
                  className="space-y-5"
                  noValidate
                >
                  <h3 className="text-foreground font-display font-semibold text-lg mb-6">
                    {t("contact.formTitle", "Send a Message")}
                  </h3>

                  {submitError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 p-3.5 rounded-lg border border-red-600/30 dark:border-red-400/30 bg-red-600/5 dark:bg-red-400/10 text-red-600 dark:text-red-400 text-xs"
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

                  {/* Name + Email row */}
                  <div className="grid sm:grid-cols-2 gap-5">
                    {/* Name field */}
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-xs font-semibold text-foreground mb-2"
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
                        className={`w-full min-h-[44px] bg-background border text-foreground rounded-lg px-4 py-3 text-sm placeholder:text-muted focus:ring-2 transition-all focus-visible:outline-none ${
                          errors.name
                            ? "border-red-600/60 dark:border-red-400/60 focus:border-red-600 dark:focus:border-red-400 focus:ring-red-500/20"
                            : "border-border-muted focus:border-primary focus:ring-primary/20"
                        }`}
                      />
                      {errors.name && (
                        <span
                          id="contact-name-error"
                          className="text-red-600 dark:text-red-400 text-xs mt-1.5 block animate-fadeIn"
                          role="alert"
                        >
                          {errors.name}
                        </span>
                      )}
                    </div>

                    {/* Email field */}
                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-xs font-semibold text-foreground mb-2"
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
                        className={`w-full min-h-[44px] bg-background border text-foreground rounded-lg px-4 py-3 text-sm placeholder:text-muted focus:ring-2 transition-all focus-visible:outline-none ${
                          errors.email
                            ? "border-red-600/60 dark:border-red-400/60 focus:border-red-600 dark:focus:border-red-400 focus:ring-red-500/20"
                            : "border-border-muted focus:border-primary focus:ring-primary/20"
                        }`}
                      />
                      {errors.email && (
                        <span
                          id="contact-email-error"
                          className="text-red-600 dark:text-red-400 text-xs mt-1.5 block animate-fadeIn"
                          role="alert"
                        >
                          {errors.email}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Message field */}
                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-xs font-semibold text-foreground mb-2"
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
                        "Tell me about the role or opportunity...",
                      )}
                      className={`w-full bg-background border text-foreground rounded-lg px-4 py-3 text-sm placeholder:text-muted focus:ring-2 transition-all focus-visible:outline-none resize-none ${
                        errors.message
                          ? "border-red-600/60 dark:border-red-400/60 focus:border-red-600 dark:focus:border-red-400 focus:ring-red-500/20"
                          : "border-border-muted focus:border-primary focus:ring-primary/20"
                      }`}
                    />
                    {errors.message && (
                      <span
                        id="contact-message-error"
                        className="text-red-600 dark:text-red-400 text-xs mt-1.5 block animate-fadeIn"
                        role="alert"
                      >
                        {errors.message}
                      </span>
                    )}
                  </div>

                  {/* Submit button */}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full min-h-[44px] bg-primary text-white dark:text-black font-semibold py-3.5 rounded-lg hover:bg-primary-dark transition-all flex items-center justify-center gap-2 text-sm shadow-sm hover:shadow-glow disabled:opacity-60 disabled:cursor-not-allowed active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
                  >
                    {isSubmitting ? (
                      <>
                        <span
                          className="w-4 h-4 border-2 border-white/30 border-t-white dark:border-black/30 dark:border-t-black rounded-full animate-spin"
                          aria-hidden="true"
                        />
                        {t("contact.sending", "Sending...")}
                      </>
                    ) : (
                      <>
                        {t(
                          "contact.sendButton",
                          t("contact.sendMessageButton", "Send Message"),
                        )}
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
