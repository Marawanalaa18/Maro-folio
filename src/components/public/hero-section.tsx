"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import { ArrowDownRight, ArrowRight } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MagneticButton } from "@/components/ui/magnetic-button";
import type { Profile, SiteSettings } from "@/lib/types";

interface HeroSectionProps {
  profile: Profile;
  settings: SiteSettings;
}

export function HeroSection({ profile, settings }: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.from(".hero-reveal", {
        y: 34,
        opacity: 0,
        duration: 0.9,
        stagger: 0.09,
        ease: "power3.out",
        clearProps: "transform",
      });

      if (mediaRef.current && sectionRef.current) {
        gsap.to(mediaRef.current, {
          yPercent: 10,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const nameParts = profile.full_name.split(" ");
  const firstName = nameParts[0] || profile.full_name;
  const lastName = nameParts.slice(1).join(" ");

  return (
    <section
      ref={sectionRef}
      id="hero"
      className="relative min-h-[92svh] overflow-x-clip bg-[var(--bg-primary)] pt-20 pb-12 md:pt-24 md:pb-16"
    >
      <div className="mx-auto flex max-w-[1440px] flex-col justify-between px-6 md:px-10 lg:px-14">
        {/* Top meta row */}
        <div className="hero-reveal flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
          <div className="flex items-center gap-3 text-xs uppercase tracking-[0.14em] text-[var(--text-secondary)]">
            <span
              className={`inline-block h-2 w-2 rounded-full ${
                profile.availability_active
                  ? "bg-[var(--accent)]"
                  : "bg-[var(--text-muted)]"
              }`}
              aria-hidden="true"
            />
            <span>{profile.availability_status}</span>
          </div>
          <p className="font-display text-xs uppercase tracking-[0.14em] text-[var(--text-muted)]">
            {profile.main_interest} · {profile.location}
          </p>
        </div>

        {/* Main Asymmetric Editorial Grid */}
        <div className="mt-7 grid grid-cols-1 items-center gap-8 lg:mt-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-8">
            <p className="hero-reveal font-display text-xs font-medium uppercase tracking-[0.2em] text-[var(--accent-ink)]">
              {profile.title}
            </p>
            <h1 className="hero-reveal font-display mt-3.5 text-[clamp(3rem,8vw,7.4rem)] font-medium leading-[0.92] tracking-[-0.045em] text-[var(--text-primary)]">
              <span className="block">{firstName}</span>
              {lastName ? (
                <span className="block text-[var(--text-secondary)]">
                  {lastName}
                  <span className="text-[var(--accent)]">.</span>
                </span>
              ) : null}
            </h1>

            <p className="hero-reveal font-editorial mt-6 max-w-2xl text-lg font-normal leading-relaxed text-[var(--text-primary)] md:text-xl md:leading-[1.4]">
              {profile.hero_tagline}
            </p>
            <p className="hero-reveal mt-3 max-w-xl text-sm leading-relaxed text-[var(--text-secondary)] md:text-[15px]">
              {profile.hero_intro}
            </p>

            <div className="hero-reveal mt-7 flex flex-wrap items-center gap-4">
              <MagneticButton href="/#projects" variant="primary">
                <span>{settings.primary_cta_label}</span>
                <ArrowDownRight className="h-4 w-4" />
              </MagneticButton>
              <MagneticButton href="/#contact" variant="secondary">
                <span>{settings.secondary_cta_label}</span>
                <ArrowRight className="h-4 w-4" />
              </MagneticButton>
            </div>
          </div>

          {/* Sculptural visual artifact */}
          <div className="hero-reveal lg:col-span-4">
            <div className="relative aspect-[4/4.6] max-h-[470px] w-full overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-secondary)]">
              <div ref={mediaRef} className="relative h-[112%] w-full -top-[6%]">
                <Image
                  src={profile.avatar_url || "/images/hero-sculpture.jpg"}
                  alt="Minimal sculptural obsidian and titanium monolith representing Beyond the Code"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 33vw"
                  className="object-cover"
                />
              </div>
              <div
                className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#0A0A0A]/80 to-transparent"
                aria-hidden="true"
              />
              <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between text-[10px] font-medium uppercase tracking-[0.16em] text-[#F3F0E8]/80">
                <span>{profile.brand_name}</span>
                <span>Minia Univ.</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Subtle Editorial Marquee Divider */}
      <div className="hairline-t hairline-b mt-16 overflow-hidden py-3.5 md:mt-24">
        <div className="animate-marquee flex items-center gap-12 whitespace-nowrap font-display text-xs uppercase tracking-[0.22em] text-[var(--text-muted)]">
          {[
            "Full-Stack Development",
            "C# / .NET Ecosystem",
            "ASP.NET Core MVC",
            "System Architecture",
            "Relational Databases",
            "Modern Web UI",
            "Full-Stack Development",
            "C# / .NET Ecosystem",
            "ASP.NET Core MVC",
            "System Architecture",
            "Relational Databases",
            "Modern Web UI",
          ].map((label, i) => (
            <span key={i} className="inline-flex items-center gap-12">
              <span>{label}</span>
              <span className="h-1 w-1 rounded-full bg-[var(--accent)]" aria-hidden="true" />
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
