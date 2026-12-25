"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { Profile } from "@/lib/types";

interface AboutSectionProps {
  profile: Profile;
}

export function AboutSection({ profile }: AboutSectionProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      // Progressive word-by-word illumination on scroll
      gsap.fromTo(
        ".manifesto-word",
        { opacity: 0.22 },
        {
          opacity: 1,
          stagger: 0.05,
          ease: "none",
          scrollTrigger: {
            trigger: ".manifesto-headline",
            start: "top 82%",
            end: "bottom 52%",
            scrub: true,
          },
        }
      );

      gsap.from(".about-detail-block", {
        y: 34,
        opacity: 0,
        duration: 0.85,
        stagger: 0.12,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".about-grid-area",
          start: "top 80%",
          once: true,
        },
      });
    }, ref);

    return () => ctx.revert();
  }, []);

  const words = profile.about_headline.split(" ");

  return (
    <section
      ref={ref}
      id="about"
      className="hairline-t relative bg-[var(--bg-primary)] py-28 md:py-40"
    >
      <div className="mx-auto max-w-[1600px] px-5 md:px-10 lg:px-14">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Sticky Chapter Marker */}
          <div className="lg:col-span-3">
            <div className="lg:sticky lg:top-28">
              <p className="font-display text-xs font-semibold uppercase tracking-[0.22em] text-[var(--accent-ink)]">
                01 / Identity
              </p>
              <p className="mt-4 font-display text-6xl font-medium leading-none tracking-[-0.04em] text-stroke md:text-7xl">
                01
              </p>
              <div className="mt-6 h-px w-16 bg-[var(--accent)]" />
              <p className="mt-4 text-[11px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
                {profile.location}
              </p>
              <p className="mt-1 text-[11px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
                {profile.main_interest}
              </p>
            </div>
          </div>

          {/* Editorial Manifesto */}
          <div className="lg:col-span-9">
            <h2 className="manifesto-headline font-display text-[clamp(2.1rem,4.9vw,4.5rem)] font-medium leading-[1.06] tracking-[-0.035em] text-[var(--text-primary)]">
              {words.map((word, idx) => (
                <span key={idx} className="manifesto-word inline-block mr-[0.26em]">
                  {word}
                </span>
              ))}
            </h2>

            <p className="about-detail-block font-editorial mt-10 max-w-3xl text-lg leading-relaxed text-[var(--text-secondary)] md:text-xl">
              {profile.about_intro}
            </p>

            {/* Asymmetric Brutalist Ledger */}
            <div className="about-grid-area mt-16 divide-y divide-[var(--border-subtle)] border-t border-b border-[var(--border-subtle)]">
              <div className="about-detail-block grid grid-cols-1 gap-4 py-8 md:grid-cols-12">
                <div className="font-display text-[11px] uppercase tracking-[0.2em] text-[var(--accent-ink)] md:col-span-4">
                  A / Academic Foundation
                </div>
                <p className="text-sm leading-relaxed text-[var(--text-secondary)] md:col-span-8 md:text-base">
                  {profile.about_academic}
                </p>
              </div>

              <div className="about-detail-block grid grid-cols-1 gap-4 py-8 md:grid-cols-12">
                <div className="font-display text-[11px] uppercase tracking-[0.2em] text-[var(--accent-ink)] md:col-span-4">
                  B / Technical Philosophy
                </div>
                <p className="text-sm leading-relaxed text-[var(--text-secondary)] md:col-span-8 md:text-base">
                  {profile.about_philosophy}
                </p>
              </div>

              <div className="about-detail-block grid grid-cols-1 gap-4 py-8 md:grid-cols-12">
                <div className="font-display text-[11px] uppercase tracking-[0.2em] text-[var(--accent-ink)] md:col-span-4">
                  C / Building Approach
                </div>
                <p className="text-sm leading-relaxed text-[var(--text-secondary)] md:col-span-8 md:text-base">
                  {profile.about_approach}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
