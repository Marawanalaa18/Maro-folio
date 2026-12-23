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
      gsap.from(".about-reveal", {
        y: 28,
        opacity: 0,
        duration: 0.8,
        stagger: 0.1,
        ease: "power2.out",
        scrollTrigger: {
          trigger: ref.current,
          start: "top 78%",
          once: true,
        },
      });
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={ref}
      id="about"
      className="bg-[var(--bg-primary)] py-24 md:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-6 md:px-10 lg:px-14">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Section Label */}
          <div className="lg:col-span-3">
            <p className="about-reveal font-display text-xs uppercase tracking-[0.18em] text-[var(--accent-ink)]">
              01 / About
            </p>
            <p className="about-reveal mt-3 text-xs uppercase tracking-[0.14em] text-[var(--text-muted)]">
              {profile.location}
            </p>
          </div>

          {/* Editorial Headline & Columns */}
          <div className="lg:col-span-9">
            <h2 className="about-reveal font-display text-[clamp(2rem,4.5vw,3.75rem)] font-medium leading-[1.06] tracking-[-0.03em] text-[var(--text-primary)]">
              {profile.about_headline}
            </h2>

            <p className="about-reveal font-editorial mt-8 max-w-3xl text-lg leading-relaxed text-[var(--text-secondary)]">
              {profile.about_intro}
            </p>

            <div className="hairline-t mt-14 grid grid-cols-1 gap-10 pt-10 md:grid-cols-3">
              <div className="about-reveal">
                <p className="font-display text-xs uppercase tracking-[0.16em] text-[var(--text-primary)]">
                  Academic Foundation
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {profile.about_academic}
                </p>
              </div>
              <div className="about-reveal">
                <p className="font-display text-xs uppercase tracking-[0.16em] text-[var(--text-primary)]">
                  Technical Philosophy
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {profile.about_philosophy}
                </p>
              </div>
              <div className="about-reveal">
                <p className="font-display text-xs uppercase tracking-[0.16em] text-[var(--text-primary)]">
                  Approach to Building
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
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
