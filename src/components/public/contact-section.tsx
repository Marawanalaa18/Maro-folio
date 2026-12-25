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
      className="hairline-t relative overflow-x-clip bg-[var(--bg-secondary)] py-28 md:py-40"
    >
      <div className="mx-auto max-w-[1600px] px-5 md:px-10 lg:px-14">
        {/* Dramatic Finale Headline */}
        <p className="font-display text-xs font-semibold uppercase tracking-[0.22em] text-[var(--accent-ink)]">
          06 / Start a Conversation
        </p>
        <h2 className="font-display mt-4 text-[clamp(2.8rem,8.4vw,8.2rem)] font-medium uppercase leading-[0.88] tracking-[-0.045em] text-[var(--text-primary)]">
          Have a project <br />
          <span className="text-stroke">in mind</span>
          <span className="text-[var(--accent)]">?</span>
        </h2>

        <div className="hairline-t mt-16 grid grid-cols-1 gap-14 pt-12 lg:grid-cols-12">
          {/* Direct Channels */}
          <div className="flex flex-col justify-between gap-10 lg:col-span-5">
            <div className="space-y-8">
              <p className="max-w-md text-sm leading-relaxed text-[var(--text-secondary)] md:text-base">
                Open to thoughtful collaborations, full-stack opportunities, and interesting engineering conversations. Messages go directly into the portfolio inbox.
              </p>

              {email ? (
                <div>
                  <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[var(--text-muted)]">
                    Direct Email
                  </p>
                  <a
                    href={`mailto:${email}`}
                    className="group mt-2 inline-flex items-center gap-2 font-display text-2xl font-medium tracking-[-0.02em] text-[var(--text-primary)] transition-colors hover:text-[var(--accent-ink)] md:text-3xl"
                  >
                    <span>{email}</span>
                    <ArrowUpRight className="h-5 w-5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </a>
                </div>
              ) : null}

              <div>
                <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[var(--text-muted)]">
                  Elsewhere
                </p>
                <div className="mt-3 flex flex-wrap gap-3">
                  {socialLinks.map((link) => (
                    <a
                      key={link.id}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 border border-[var(--border-strong)] px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-[#080808]"
                    >
                      {link.label}
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Minimal Brutalist Contact Form */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-7 md:p-11"
            >
              {/* Honeypot */}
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

              <div className="grid grid-cols-1 gap-7 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-[10px] font-medium uppercase tracking-[0.18em] text-[var(--text-muted)]"
                  >
                    01 / Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="mt-2 w-full border-b border-[var(--border-strong)] bg-transparent py-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-[10px] font-medium uppercase tracking-[0.18em] text-[var(--text-muted)]"
                  >
                    02 / Email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={senderEmail}
                    onChange={(e) => setSenderEmail(e.target.value)}
                    placeholder="you@domain.com"
                    className="mt-2 w-full border-b border-[var(--border-strong)] bg-transparent py-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-7">
                <label
                  htmlFor="contact-subject"
                  className="block text-[10px] font-medium uppercase tracking-[0.18em] text-[var(--text-muted)]"
                >
                  03 / Subject
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Project inquiry, collaboration, or hello"
                  className="mt-2 w-full border-b border-[var(--border-strong)] bg-transparent py-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
                />
              </div>

              <div className="mt-7">
                <label
                  htmlFor="contact-message"
                  className="block text-[10px] font-medium uppercase tracking-[0.18em] text-[var(--text-muted)]"
                >
                  04 / Message
                </label>
                <textarea
                  id="contact-message"
                  required
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell me about what you're building..."
                  className="mt-2 w-full resize-y border-b border-[var(--border-strong)] bg-transparent py-3 text-sm leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
                />
              </div>

              {status === "error" && errorMsg ? (
                <p role="alert" className="mt-5 text-xs font-medium text-[var(--danger)]">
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

              <div className="mt-9 flex items-center justify-between gap-4">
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
