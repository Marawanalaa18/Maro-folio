"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { Project } from "@/lib/types";

interface ProjectsSectionProps {
  projects: Project[];
}

export function ProjectsSection({ projects }: ProjectsSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  const categories = useMemo(() => {
    const unique = Array.from(new Set(projects.map((p) => p.category)));
    return ["All", ...unique];
  }, [projects]);

  const filtered = useMemo(() => {
    if (selectedCategory === "All") return projects;
    return projects.filter((p) => p.category === selectedCategory);
  }, [projects, selectedCategory]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>(".case-mask-frame").forEach((frame) => {
        gsap.fromTo(
          frame,
          { clipPath: "inset(10% 0% 0% 0%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 1.0,
            ease: "power3.out",
            scrollTrigger: {
              trigger: frame,
              start: "top 85%",
              once: true,
            },
          }
        );
      });

      gsap.utils.toArray<HTMLElement>(".case-parallax-img").forEach((img) => {
        gsap.fromTo(
          img,
          { yPercent: -6 },
          {
            yPercent: 6,
            ease: "none",
            scrollTrigger: {
              trigger: img.parentElement || img,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          }
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [filtered]);

  return (
    <section
      ref={sectionRef}
      id="projects"
      className="hairline-t relative bg-[var(--bg-primary)] py-28 md:py-40"
    >
      <div className="mx-auto max-w-[1600px] px-5 md:px-10 lg:px-14">
        {/* Dramatic Section Header */}
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div>
            <p className="font-display text-xs font-semibold uppercase tracking-[0.22em] text-[var(--accent-ink)]">
              03 / Selected Archive
            </p>
            <h2 className="font-display mt-3 text-[clamp(2.6rem,6vw,5.6rem)] font-medium uppercase leading-[0.92] tracking-[-0.04em] text-[var(--text-primary)]">
              Case <span className="text-stroke">Studies</span>
            </h2>
          </div>

          {/* Filter Rail */}
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-[var(--border-subtle)] pb-2">
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`relative pb-1 text-[11px] font-medium uppercase tracking-[0.14em] transition-colors ${
                    active
                      ? "text-[var(--accent-ink)]"
                      : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {cat}
                  {active ? (
                    <span className="absolute inset-x-0 -bottom-[9px] h-[2px] bg-[var(--accent)]" />
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>

        {/* Alternating Agency Case-Study Gallery */}
        {filtered.length === 0 ? (
          <div className="hairline-t hairline-b mt-16 py-20 text-center text-sm text-[var(--text-muted)]">
            No published projects in this category yet.
          </div>
        ) : (
          <div className="mt-16 space-y-24 md:mt-24 md:space-y-36">
            {filtered.map((project, idx) => {
              const num = String(idx + 1).padStart(2, "0");
              const isHeroFeature = idx % 3 === 0;

              if (isHeroFeature) {
                // Full-width cinematic banner composition
                return (
                  <article key={project.id} className="group">
                    <Link
                      href={`/projects/${project.slug}`}
                      data-cursor="EXPLORE"
                      className="case-mask-frame relative block aspect-[16/10] w-full overflow-hidden border border-[var(--border-subtle)] bg-[#080808] md:aspect-[16/8.2]"
                    >
                      {project.main_image_url ? (
                        <div className="case-parallax-img relative h-[116%] w-full -top-[8%]">
                          <Image
                            src={project.main_image_url}
                            alt={`${project.title} — ${project.subtitle}`}
                            fill
                            sizes="100vw"
                            className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                          />
                        </div>
                      ) : null}
                      <div
                        className="absolute inset-0 bg-gradient-to-t from-[#080808]/92 via-[#080808]/25 to-transparent"
                        aria-hidden="true"
                      />

                      {/* Giant corner numeral */}
                      <span
                        aria-hidden="true"
                        className="font-display pointer-events-none absolute right-5 top-3 text-[clamp(4rem,10vw,9rem)] font-medium leading-none tracking-[-0.04em] text-stroke-light md:right-8 md:top-5"
                      >
                        {num}
                      </span>

                      {/* Overlaid editorial typography */}
                      <div className="absolute inset-x-0 bottom-0 flex flex-col justify-between gap-4 p-6 md:flex-row md:items-end md:p-10">
                        <div>
                          <div className="flex flex-wrap items-center gap-3 text-[10px] font-medium uppercase tracking-[0.2em] text-[#C5FF41]">
                            <span>{project.category}</span>
                            <span className="text-[#F4F1E9]/40">·</span>
                            <span className="text-[#F4F1E9]/70">{project.project_date}</span>
                          </div>
                          <h3 className="font-display mt-2 text-[clamp(1.8rem,4.4vw,4rem)] font-medium uppercase leading-[0.98] tracking-[-0.03em] text-[#F4F1E9]">
                            {project.title}
                          </h3>
                          <p className="mt-2 max-w-xl text-sm text-[#F4F1E9]/75 md:text-base">
                            {project.summary}
                          </p>
                        </div>

                        <span className="inline-flex shrink-0 items-center gap-2 border border-[#F4F1E9]/35 bg-[#080808]/50 px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#F4F1E9] backdrop-blur-sm transition-colors group-hover:border-[#C5FF41] group-hover:bg-[#C5FF41] group-hover:text-[#080808]">
                          <span>Explore</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </span>
                      </div>
                    </Link>

                    {/* Minimal bottom tech ledger */}
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-[11px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
                      <span>{project.subtitle}</span>
                      <div className="flex flex-wrap gap-3">
                        {project.technologies.map((tech) => (
                          <span key={tech} className="text-[var(--text-secondary)]">
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                  </article>
                );
              }

              // Asymmetric Editorial Split
              const reverse = idx % 2 === 0;
              return (
                <article
                  key={project.id}
                  className="hairline-t group grid grid-cols-1 items-center gap-10 pt-12 lg:grid-cols-12 lg:gap-14"
                >
                  <div
                    className={`lg:col-span-7 ${reverse ? "lg:order-2" : "lg:order-1"}`}
                  >
                    <Link
                      href={`/projects/${project.slug}`}
                      data-cursor="EXPLORE"
                      className="case-mask-frame relative block aspect-[16/10] w-full overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-secondary)]"
                    >
                      {project.main_image_url ? (
                        <div className="case-parallax-img relative h-[116%] w-full -top-[8%]">
                          <Image
                            src={project.main_image_url}
                            alt={`${project.title} — ${project.subtitle}`}
                            fill
                            sizes="(max-width: 1024px) 100vw, 58vw"
                            className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.05]"
                          />
                        </div>
                      ) : null}
                    </Link>
                  </div>

                  <div
                    className={`lg:col-span-5 ${reverse ? "lg:order-1" : "lg:order-2"}`}
                  >
                    <span className="font-display text-6xl font-medium leading-none tracking-[-0.04em] text-stroke md:text-7xl">
                      {num}
                    </span>

                    <div className="mt-4 flex flex-wrap items-center gap-3 text-[10px] font-medium uppercase tracking-[0.2em] text-[var(--accent-ink)]">
                      <span>{project.category}</span>
                      <span className="text-[var(--text-muted)]">·</span>
                      <span className="text-[var(--text-muted)]">{project.project_date}</span>
                    </div>

                    <h3 className="font-display mt-3 text-[clamp(1.9rem,3.6vw,3.2rem)] font-medium uppercase leading-[1.0] tracking-[-0.03em] text-[var(--text-primary)]">
                      <Link
                        href={`/projects/${project.slug}`}
                        className="transition-colors hover:text-[var(--accent-ink)]"
                      >
                        {project.title}
                      </Link>
                    </h3>

                    <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)] md:text-base">
                      {project.summary}
                    </p>

                    <div className="mt-6 flex flex-wrap gap-2">
                      {project.technologies.map((tech) => (
                        <span
                          key={tech}
                          className="border border-[var(--border-subtle)] px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.12em] text-[var(--text-secondary)]"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>

                    <div className="mt-8">
                      <Link
                        href={`/projects/${project.slug}`}
                        className="group/btn inline-flex items-center gap-2 border-b border-[var(--text-primary)] pb-1 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent-ink)]"
                      >
                        <span>View Case Study</span>
                        <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
