"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import type { Project } from "@/lib/types";

interface ProjectsSectionProps {
  projects: Project[];
}

export function ProjectsSection({ projects }: ProjectsSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  const categories = useMemo(() => {
    const unique = Array.from(new Set(projects.map((p) => p.category)));
    return ["All", ...unique];
  }, [projects]);

  const filtered = useMemo(() => {
    if (selectedCategory === "All") return projects;
    return projects.filter((p) => p.category === selectedCategory);
  }, [projects, selectedCategory]);

  return (
    <section
      id="projects"
      className="hairline-t bg-[var(--bg-primary)] py-24 md:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-6 md:px-10 lg:px-14">
        {/* Header */}
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div>
            <p className="font-display text-xs uppercase tracking-[0.18em] text-[var(--accent-ink)]">
              03 / Selected Work
            </p>
            <h2 className="font-display mt-3 text-[clamp(2.2rem,5vw,4.25rem)] font-medium leading-[1.02] tracking-[-0.035em] text-[var(--text-primary)]">
              Featured Projects
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`relative px-3.5 py-2 text-[11px] font-medium uppercase tracking-[0.12em] transition-colors ${
                    active
                      ? "bg-[var(--text-primary)] text-[var(--bg-primary)]"
                      : "border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Asymmetric Editorial Showcase */}
        {filtered.length === 0 ? (
          <div className="hairline-t hairline-b mt-14 py-16 text-center text-sm text-[var(--text-muted)]">
            No published projects in this category yet.
          </div>
        ) : (
          <div className="mt-14 space-y-20 md:space-y-28">
            <AnimatePresence mode="popLayout">
              {filtered.map((project, idx) => {
                const isEven = idx % 2 === 0;
                return (
                  <motion.article
                    key={project.id}
                    layout
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 12 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                    className="hairline-t grid grid-cols-1 items-center gap-8 pt-10 lg:grid-cols-12 lg:gap-12"
                  >
                    {/* Image */}
                    <div
                      className={`lg:col-span-7 ${
                        isEven ? "lg:order-1" : "lg:order-2"
                      }`}
                    >
                      <Link
                        href={`/projects/${project.slug}`}
                        data-cursor="VIEW"
                        className="group relative block aspect-[16/10] w-full overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-secondary)]"
                      >
                        {project.main_image_url ? (
                          <Image
                            src={project.main_image_url}
                            alt={`${project.title} — ${project.subtitle}`}
                            fill
                            sizes="(max-width: 1024px) 100vw, 58vw"
                            className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center font-display text-sm uppercase tracking-[0.16em] text-[var(--text-muted)]">
                            {project.title}
                          </div>
                        )}
                      </Link>
                    </div>

                    {/* Details */}
                    <div
                      className={`lg:col-span-5 ${
                        isEven ? "lg:order-2" : "lg:order-1"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-4 text-[11px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
                        <span className="font-display">
                          0{idx + 1} — {project.category}
                        </span>
                        <span>{project.project_date}</span>
                      </div>

                      <h3 className="font-display mt-5 text-3xl font-medium tracking-[-0.025em] text-[var(--text-primary)] md:text-4xl">
                        <Link
                          href={`/projects/${project.slug}`}
                          className="transition-colors hover:text-[var(--accent-ink)]"
                        >
                          {project.title}
                        </Link>
                      </h3>

                      {project.subtitle ? (
                        <p className="mt-2 text-xs font-medium uppercase tracking-[0.14em] text-[var(--accent-ink)]">
                          {project.subtitle}
                        </p>
                      ) : null}

                      <p className="mt-5 text-sm leading-relaxed text-[var(--text-secondary)] md:text-base">
                        {project.summary}
                      </p>

                      {project.technologies.length > 0 ? (
                        <div className="mt-6 flex flex-wrap gap-2">
                          {project.technologies.map((tech) => (
                            <span
                              key={tech}
                              className="border border-[var(--border-subtle)] px-2.5 py-1 text-[11px] text-[var(--text-secondary)]"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      ) : null}

                      <div className="mt-8">
                        <Link
                          href={`/projects/${project.slug}`}
                          className="group inline-flex items-center gap-2 border-b border-[var(--text-primary)] pb-1 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent-ink)]"
                        >
                          <span>View Case Study</span>
                          <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </Link>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>
    </section>
  );
}
