"use client";

import React, { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Minus } from "lucide-react";
import type { SkillCategory, Skill } from "@/lib/types";

interface SkillsSectionProps {
  categories: Array<SkillCategory & { skills: Skill[] }>;
}

export function SkillsSection({ categories }: SkillsSectionProps) {
  const [activeId, setActiveId] = useState<string>(categories[0]?.id || "");

  const allSkills = useMemo(
    () => categories.flatMap((c) => c.skills),
    [categories]
  );

  const primaryStrip = useMemo(() => {
    const list = allSkills.filter((s) => s.is_primary);
    const base = list.length > 0 ? list : allSkills;
    return [...base, ...base, ...base];
  }, [allSkills]);

  const secondaryStrip = useMemo(() => {
    const list = allSkills.filter((s) => !s.is_primary);
    const base = list.length > 0 ? list : allSkills;
    return [...base, ...base, ...base];
  }, [allSkills]);

  return (
    <section
      id="skills"
      className="hairline-t relative overflow-x-clip bg-[var(--bg-secondary)] py-28 md:py-36"
    >
      {/* Header */}
      <div className="mx-auto max-w-[1600px] px-5 md:px-10 lg:px-14">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="font-display text-xs font-semibold uppercase tracking-[0.22em] text-[var(--accent-ink)]">
              02 / Ecosystem
            </p>
            <h2 className="font-display mt-3 text-[clamp(2.4rem,5.5vw,5rem)] font-medium uppercase leading-[0.95] tracking-[-0.04em] text-[var(--text-primary)]">
              Technical <span className="text-stroke">Stack</span>
            </h2>
          </div>
          <p className="max-w-sm text-xs leading-relaxed text-[var(--text-secondary)]">
            A curated technical index organized by discipline — zero artificial percentage bars. Hover or select any row to inspect tools and focus areas.
          </p>
        </div>
      </div>

      {/* Dual Opposite-Direction Kinetic Typography Strips */}
      {allSkills.length > 0 ? (
        <div className="marquee-wrap hairline-t hairline-b mt-14 space-y-2 py-6">
          <div className="animate-marquee flex items-center gap-10 whitespace-nowrap">
            {primaryStrip.map((skill, idx) => (
              <span
                key={`p-${skill.id}-${idx}`}
                className="inline-flex items-center gap-10 font-display text-[clamp(1.8rem,4vw,3.4rem)] font-medium uppercase tracking-[-0.03em] text-[var(--text-primary)]"
              >
                <span>{skill.name}</span>
                <span className="h-2.5 w-2.5 rounded-full bg-[var(--accent)]" aria-hidden="true" />
              </span>
            ))}
          </div>
          <div className="animate-marquee-reverse flex items-center gap-10 whitespace-nowrap">
            {secondaryStrip.map((skill, idx) => (
              <span
                key={`s-${skill.id}-${idx}`}
                className="inline-flex items-center gap-10 font-display text-[clamp(1.6rem,3.6vw,3rem)] font-medium uppercase tracking-[-0.03em] text-stroke"
              >
                <span>{skill.name}</span>
                <span className="text-xs text-[var(--accent-ink)]" style={{ WebkitTextStroke: "0px" }}>
                  +
                </span>
              </span>
            ))}
          </div>
        </div>
      ) : null}

      {/* Interactive Discipline Accordion Index */}
      <div className="mx-auto mt-16 max-w-[1600px] px-5 md:px-10 lg:px-14">
        <div className="divide-y divide-[var(--border-subtle)] border-t border-b border-[var(--border-subtle)]">
          {categories.map((cat, idx) => {
            const isOpen = activeId === cat.id;
            return (
              <div key={cat.id} className="group">
                <button
                  type="button"
                  onClick={() => setActiveId(isOpen ? "" : cat.id)}
                  onMouseEnter={() => setActiveId(cat.id)}
                  aria-expanded={isOpen}
                  className="grid w-full grid-cols-12 items-center gap-4 py-7 text-left transition-colors md:py-9"
                >
                  <span
                    className={`col-span-2 font-display text-xs transition-colors sm:col-span-1 ${
                      isOpen ? "text-[var(--accent-ink)]" : "text-[var(--text-muted)]"
                    }`}
                  >
                    0{idx + 1}
                  </span>

                  <span
                    className={`col-span-8 font-display text-[clamp(1.35rem,3vw,2.6rem)] font-medium tracking-[-0.03em] transition-all duration-300 sm:col-span-7 ${
                      isOpen
                        ? "translate-x-2 text-[var(--text-primary)]"
                        : "text-[var(--text-secondary)] group-hover:translate-x-1 group-hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {cat.name}
                  </span>

                  <span className="hidden font-display text-[11px] uppercase tracking-[0.18em] text-[var(--text-muted)] sm:col-span-3 sm:block sm:text-right">
                    {cat.skills.length} {cat.skills.length === 1 ? "item" : "items"}
                  </span>

                  <span className="col-span-2 flex justify-end sm:col-span-1">
                    {isOpen ? (
                      <Minus className="h-4 w-4 text-[var(--accent-ink)]" />
                    ) : (
                      <Plus className="h-4 w-4 text-[var(--text-muted)] group-hover:text-[var(--text-primary)]" />
                    )}
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen ? (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="grid grid-cols-1 gap-6 pb-9 pl-0 sm:pl-[8.333%] md:grid-cols-12">
                        {cat.description ? (
                          <p className="text-xs leading-relaxed text-[var(--text-muted)] md:col-span-4">
                            {cat.description}
                          </p>
                        ) : null}
                        <div className="flex flex-wrap gap-2.5 md:col-span-8">
                          {cat.skills.length === 0 ? (
                            <span className="text-xs italic text-[var(--text-muted)]">
                              No skills listed yet — add entries via Admin CMS.
                            </span>
                          ) : (
                            cat.skills.map((skill) => (
                              <span
                                key={skill.id}
                                className={`inline-flex items-center gap-2 border px-4 py-2 text-xs font-medium tracking-[0.04em] transition-colors ${
                                  skill.is_primary
                                    ? "border-[var(--accent)] bg-[var(--accent)] text-[#080808]"
                                    : "border-[var(--border-strong)] bg-[var(--bg-primary)] text-[var(--text-primary)]"
                                }`}
                              >
                                <span>{skill.name}</span>
                                {skill.note ? (
                                  <span
                                    className={`text-[10px] ${
                                      skill.is_primary
                                        ? "text-[#080808]/70"
                                        : "text-[var(--text-muted)]"
                                    }`}
                                  >
                                    · {skill.note}
                                  </span>
                                ) : null}
                              </span>
                            ))
                          )}
                        </div>
                      </div>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
