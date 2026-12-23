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
      className="hairline-t bg-[var(--bg-secondary)] py-24 md:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-6 md:px-10 lg:px-14">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-3">
            <p className="font-display text-xs uppercase tracking-[0.18em] text-[var(--accent-ink)]">
              04 / Background
            </p>
            <h2 className="font-display mt-3 text-3xl font-medium tracking-[-0.03em] text-[var(--text-primary)]">
              Education & Journey
            </h2>
            <p className="mt-4 text-xs leading-relaxed text-[var(--text-muted)]">
              Only verified entries are shown here. Additional experience, courses, and certificates can be added anytime via the Admin CMS.
            </p>
          </div>

          <div className="space-y-14 lg:col-span-9">
            {/* Education */}
            <div>
              <p className="font-display text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--text-muted)]">
                Education
              </p>
              <div className="mt-4 divide-y divide-[var(--border-subtle)] border-t border-b border-[var(--border-subtle)]">
                {education.map((item) => (
                  <div
                    key={item.id}
                    className="grid grid-cols-1 gap-4 py-7 md:grid-cols-12"
                  >
                    <div className="font-display text-xs uppercase tracking-[0.12em] text-[var(--text-muted)] md:col-span-3">
                      {item.start_date} — {item.is_current ? "Present" : item.end_date}
                    </div>
                    <div className="md:col-span-9">
                      <h3 className="font-display text-xl font-medium text-[var(--text-primary)]">
                        {item.degree}
                      </h3>
                      <p className="mt-1 text-sm text-[var(--accent-ink)]">
                        {item.institution}
                        {item.location ? ` · ${item.location}` : ""}
                      </p>
                      {item.description ? (
                        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)]">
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
                <p className="font-display text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--text-muted)]">
                  Experience, Training & Activities
                </p>
                <div className="mt-4 divide-y divide-[var(--border-subtle)] border-t border-b border-[var(--border-subtle)]">
                  {experience.map((item) => (
                    <div
                      key={item.id}
                      className="grid grid-cols-1 gap-4 py-7 md:grid-cols-12"
                    >
                      <div className="md:col-span-3">
                        <span className="inline-block border border-[var(--border-subtle)] px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.14em] text-[var(--text-secondary)]">
                          {item.entry_type}
                        </span>
                        <p className="font-display mt-2 text-xs uppercase tracking-[0.12em] text-[var(--text-muted)]">
                          {item.start_date} —{" "}
                          {item.is_current ? "Present" : item.end_date}
                        </p>
                      </div>
                      <div className="md:col-span-9">
                        <h3 className="font-display text-xl font-medium text-[var(--text-primary)]">
                          {item.role}
                        </h3>
                        <p className="mt-1 text-sm text-[var(--accent-ink)]">
                          {item.organization}
                          {item.location ? ` · ${item.location}` : ""}
                        </p>
                        {item.description ? (
                          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)]">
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
                <p className="font-display text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--text-muted)]">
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
                          className="inline-flex items-center gap-1 text-xs font-medium uppercase tracking-[0.12em] text-[var(--accent-ink)]"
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
