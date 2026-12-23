"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { SkillCategory, Skill } from "@/lib/types";

interface SkillsSectionProps {
  categories: Array<SkillCategory & { skills: Skill[] }>;
}

export function SkillsSection({ categories }: SkillsSectionProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.from(".skill-row", {
        y: 22,
        opacity: 0,
        duration: 0.7,
        stagger: 0.08,
        ease: "power2.out",
        scrollTrigger: {
          trigger: ref.current,
          start: "top 80%",
          once: true,
        },
      });
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={ref}
      id="skills"
      className="hairline-t bg-[var(--bg-secondary)] py-24 md:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-6 md:px-10 lg:px-14">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-3">
            <p className="font-display text-xs uppercase tracking-[0.18em] text-[var(--accent-ink)]">
              02 / Capabilities
            </p>
          </div>
          <div className="lg:col-span-9">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <h2 className="font-display text-[clamp(2rem,4vw,3.25rem)] font-medium leading-[1.08] tracking-[-0.03em] text-[var(--text-primary)]">
                Technical Index
              </h2>
              <p className="max-w-sm text-xs leading-relaxed text-[var(--text-secondary)]">
                Organized by discipline without artificial proficiency percentages. Primary focus in C# and .NET.
              </p>
            </div>

            <div className="mt-14 divide-y divide-[var(--border-subtle)] border-t border-b border-[var(--border-subtle)]">
              {categories.map((cat, idx) => (
                <div
                  key={cat.id}
                  className="skill-row grid grid-cols-1 gap-6 py-8 md:grid-cols-12 md:gap-8"
                >
                  <div className="md:col-span-4">
                    <div className="flex items-baseline gap-3">
                      <span className="font-display text-xs text-[var(--text-muted)]">
                        0{idx + 1}
                      </span>
                      <h3 className="font-display text-lg font-medium text-[var(--text-primary)]">
                        {cat.name}
                      </h3>
                    </div>
                    {cat.description ? (
                      <p className="mt-2 pl-7 text-xs leading-relaxed text-[var(--text-muted)]">
                        {cat.description}
                      </p>
                    ) : null}
                  </div>

                  <div className="flex flex-wrap items-start gap-2.5 md:col-span-8">
                    {cat.skills.length === 0 ? (
                      <span className="text-xs italic text-[var(--text-muted)]">
                        No skills listed yet — add entries via Admin CMS.
                      </span>
                    ) : (
                      cat.skills.map((skill) => (
                        <div
                          key={skill.id}
                          className={`group inline-flex items-center gap-2 border px-3.5 py-2 text-xs transition-colors ${
                            skill.is_primary
                              ? "border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)]"
                              : "border-[var(--border-subtle)] bg-transparent text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                          }`}
                        >
                          {skill.is_primary ? (
                            <span
                              className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]"
                              aria-hidden="true"
                            />
                          ) : null}
                          <span className="font-medium">{skill.name}</span>
                          {skill.note ? (
                            <span className="text-[10px] text-[var(--text-muted)]">
                              · {skill.note}
                            </span>
                          ) : null}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
