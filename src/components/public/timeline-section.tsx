"use client";

import React from "react";
import { ArrowUpRight } from "lucide-react";
import type {
  CertificateEntry,
  EducationEntry,
  ExperienceEntry,
} from "@/lib/types";

interface TimelineSectionProps {
  education: EducationEntry[];
  experience: ExperienceEntry[];
  certificates: CertificateEntry[];
}

export function TimelineSection({
  education,
  experience,
  certificates,
}: TimelineSectionProps) {
  return (
    <section
      id="timeline"
      className="hairline-t bg-[var(--bg-secondary)] py-28 md:py-36"
    >
      <div className="mx-auto max-w-[1600px] px-5 md:px-10 lg:px-14">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <p className="font-display text-xs font-semibold uppercase tracking-[0.22em] text-[var(--accent-ink)]">
                04 / Background
              </p>
              <h2 className="font-display mt-3 text-[clamp(2.2rem,4.5vw,4rem)] font-medium uppercase leading-[0.96] tracking-[-0.04em] text-[var(--text-primary)]">
                Education <span className="text-stroke">&amp; Path</span>
              </h2>
              <p className="mt-5 max-w-xs text-xs leading-relaxed text-[var(--text-muted)]">
                Verified entries only. Additional experience, courses, and certificates can be published anytime from the Admin CMS.
              </p>
            </div>
          </div>

          <div className="space-y-16 lg:col-span-8">
            {/* Education */}
            <div>
              <p className="font-display text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--text-muted)]">
                Education
              </p>
              <div className="mt-4 divide-y divide-[var(--border-subtle)] border-t border-b border-[var(--border-subtle)]">
                {education.map((item) => (
                  <div
                    key={item.id}
                    className="grid grid-cols-1 gap-4 py-8 md:grid-cols-12"
                  >
                    <div className="font-display text-xs uppercase tracking-[0.14em] text-[var(--accent-ink)] md:col-span-3">
                      {item.start_date} — {item.is_current ? "Present" : item.end_date}
                    </div>
                    <div className="md:col-span-9">
                      <h3 className="font-display text-2xl font-medium tracking-[-0.02em] text-[var(--text-primary)]">
                        {item.degree}
                      </h3>
                      <p className="mt-1.5 text-sm font-medium text-[var(--text-secondary)]">
                        {item.institution}
                        {item.location ? ` · ${item.location}` : ""}
                      </p>
                      {item.description ? (
                        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--text-muted)]">
                          {item.description}
                        </p>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Experience / Training / Courses / Activities */}
            {experience.length > 0 ? (
              <div>
                <p className="font-display text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--text-muted)]">
                  Experience, Training &amp; Activities
                </p>
                <div className="mt-4 divide-y divide-[var(--border-subtle)] border-t border-b border-[var(--border-subtle)]">
                  {experience.map((item) => (
                    <div
                      key={item.id}
                      className="grid grid-cols-1 gap-4 py-8 md:grid-cols-12"
                    >
                      <div className="md:col-span-3">
                        <span className="inline-block border border-[var(--border-strong)] px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.14em] text-[var(--accent-ink)]">
                          {item.entry_type}
                        </span>
                        <p className="font-display mt-2 text-xs uppercase tracking-[0.14em] text-[var(--text-muted)]">
                          {item.start_date} —{" "}
                          {item.is_current ? "Present" : item.end_date}
                        </p>
                      </div>
                      <div className="md:col-span-9">
                        <h3 className="font-display text-2xl font-medium text-[var(--text-primary)]">
                          {item.role}
                        </h3>
                        <p className="mt-1 text-sm text-[var(--text-secondary)]">
                          {item.organization}
                          {item.location ? ` · ${item.location}` : ""}
                        </p>
                        {item.description ? (
                          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--text-muted)]">
                            {item.description}
                          </p>
                        ) : null}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            {/* Certificates */}
            {certificates.length > 0 ? (
              <div>
                <p className="font-display text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--text-muted)]">
                  Certificates
                </p>
                <div className="mt-4 divide-y divide-[var(--border-subtle)] border-t border-b border-[var(--border-subtle)]">
                  {certificates.map((cert) => (
                    <div
                      key={cert.id}
                      className="flex flex-col justify-between gap-3 py-6 sm:flex-row sm:items-center"
                    >
                      <div>
                        <h3 className="font-display text-lg font-medium text-[var(--text-primary)]">
                          {cert.title}
                        </h3>
                        <p className="text-xs text-[var(--text-secondary)]">
                          {cert.issuer}
                          {cert.issue_date ? ` · ${cert.issue_date}` : ""}
                        </p>
                      </div>
                      {cert.credential_url ? (
                        <a
                          href={cert.credential_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-medium uppercase tracking-[0.14em] text-[var(--accent-ink)]"
                        >
                          Verify
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      ) : null}
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
