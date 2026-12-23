"use client";

import React, { useState } from "react";
import { ArrowUpRight, CheckCircle2, Loader2, Send } from "lucide-react";
import { MagneticButton } from "@/components/ui/magnetic-button";
import type { SocialLink } from "@/lib/types";

interface ContactSectionProps {
  email: string;
  socialLinks: SocialLink[];
}

export function ContactSection({ email, socialLinks }: ContactSectionProps) {
  const [name, setName] = useState("");
  const [senderEmail, setSenderEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (name.trim().length < 2) {
      setErrorMsg("Please enter your name.");
      setStatus("error");
      return;
    }
    if (!senderEmail.includes("@")) {
      setErrorMsg("Please enter a valid email address.");
      setStatus("error");
      return;
    }
    if (subject.trim().length < 3) {
      setErrorMsg("Please add a brief subject.");
      setStatus("error");
      return;
    }
    if (message.trim().length < 10) {
      setErrorMsg("Please write a message of at least 10 characters.");
      setStatus("error");
      return;
    }

    setStatus("submitting");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email: senderEmail,
          subject,
          message,
          website,
        }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setErrorMsg(json.error || "Unable to send your message right now.");
        setStatus("error");
        return;
      }
      setStatus("success");
      setName("");
      setSenderEmail("");
      setSubject("");
      setMessage("");
    } catch {
      setErrorMsg("Network error. Please try again.");
      setStatus("error");
    }
  };

  return (
    <section
      id="contact"
      className="hairline-t bg-[var(--bg-secondary)] py-24 md:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-6 md:px-10 lg:px-14">
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-12">
          {/* Left column */}
          <div className="lg:col-span-5">
            <p className="font-display text-xs uppercase tracking-[0.18em] text-[var(--accent-ink)]">
              06 / Contact
            </p>
            <h2 className="font-display mt-3 text-[clamp(2.2rem,5vw,4rem)] font-medium leading-[1.02] tracking-[-0.035em] text-[var(--text-primary)]">
              Let&apos;s build something thoughtful.
            </h2>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-[var(--text-secondary)]">
              Have a question, project idea, or collaboration in mind? Send a message directly to the portfolio inbox.
            </p>

            <div className="hairline-t mt-10 space-y-6 pt-8">
              {email ? (
                <div>
                  <p className="text-[11px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
                    Direct Email
                  </p>
                  <a
                    href={`mailto:${email}`}
                    className="font-display mt-1 inline-block text-lg font-medium text-[var(--text-primary)] transition-colors hover:text-[var(--accent-ink)]"
                  >
                    {email}
                  </a>
                </div>
              ) : null}

              <div>
                <p className="text-[11px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
                  Profiles
                </p>
                <div className="mt-2.5 flex flex-wrap gap-3">
                  {socialLinks.map((link) => (
                    <a
                      key={link.id}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 border border-[var(--border-subtle)] px-4 py-2 text-xs font-medium uppercase tracking-[0.12em] text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent-ink)]"
                    >
                      {link.label}
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right column: Contact form */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-7 md:p-10"
            >
              {/* Honeypot spam trap */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="contact-website">Website</label>
                <input
                  id="contact-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--text-muted)]"
                  >
                    Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="mt-2 w-full border-b border-[var(--border-strong)] bg-transparent py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--text-muted)]"
                  >
                    Email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={senderEmail}
                    onChange={(e) => setSenderEmail(e.target.value)}
                    placeholder="you@domain.com"
                    className="mt-2 w-full border-b border-[var(--border-strong)] bg-transparent py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-6">
                <label
                  htmlFor="contact-subject"
                  className="block text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--text-muted)]"
                >
                  Subject
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Project inquiry, collaboration, or hello"
                  className="mt-2 w-full border-b border-[var(--border-strong)] bg-transparent py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
                />
              </div>

              <div className="mt-6">
                <label
                  htmlFor="contact-message"
                  className="block text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--text-muted)]"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  required
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share a brief overview of what you'd like to discuss..."
                  className="mt-2 w-full resize-y border-b border-[var(--border-strong)] bg-transparent py-2.5 text-sm leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
                />
              </div>

              {status === "error" && errorMsg ? (
                <p
                  role="alert"
                  className="mt-5 text-xs font-medium text-[var(--danger)]"
                >
                  {errorMsg}
                </p>
              ) : null}

              {status === "success" ? (
                <div
                  role="status"
                  className="mt-5 flex items-center gap-2 text-xs font-medium text-[var(--success)]"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>
                    Message received and saved to the inbox. Thank you for reaching out.
                  </span>
                </div>
              ) : null}

              <div className="mt-8">
                <MagneticButton
                  type="submit"
                  variant="primary"
                  disabled={status === "submitting"}
                >
                  {status === "submitting" ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Sending...</span>
                    </>
                  ) : (
                    <>
                      <span>Send Message</span>
                      <Send className="h-3.5 w-3.5" />
                    </>
                  )}
                </MagneticButton>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
