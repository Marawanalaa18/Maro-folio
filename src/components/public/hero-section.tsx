"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import { ArrowDown, ArrowDownRight, ArrowRight } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MagneticButton } from "@/components/ui/magnetic-button";
import { LiveEgyptClock } from "@/components/ui/live-clock";
import type { Profile, SiteSettings } from "@/lib/types";

interface HeroSectionProps {
  profile: Profile;
  settings: SiteSettings;
}

export function HeroSection({ profile, settings }: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const sculptureRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      // Mask-clipped cinematic headline entrance
      const tl = gsap.timeline({ defaults: { ease: "power4.out" } });
      tl.from(".hero-line-inner", {
        yPercent: 112,
        duration: 1.05,
        stagger: 0.1,
        delay: 0.08,
      })
        .from(
          ".hero-meta-reveal",
          {
            y: 22,
            opacity: 0,
            duration: 0.75,
            stagger: 0.07,
          },
          "-=0.65"
        )
        .from(
          ".hero-sculpture-frame",
          {
            clipPath: "inset(14% 0% 0% 0%)",
            scale: 1.06,
            opacity: 0,
            duration: 1.15,
            ease: "power3.out",
          },
          "-=0.85"
        );

      // Scroll-linked transformation
      if (headlineRef.current && sectionRef.current) {
        gsap.to(headlineRef.current, {
          yPercent: -10,
          opacity: 0.35,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      }

      if (sculptureRef.current && sectionRef.current) {
        gsap.to(sculptureRef.current, {
          yPercent: 14,
          scale: 1.06,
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

    // Direct DOM mouse parallax (zero React re-renders)
    const isFine = window.matchMedia("(pointer: fine)").matches;
    let rafId = 0;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;

    const onMove = (e: MouseEvent) => {
      targetX = (e.clientX / window.innerWidth - 0.5) * 18;
      targetY = (e.clientY / window.innerHeight - 0.5) * 14;
    };

    const loop = () => {
      currentX += (targetX - currentX) * 0.08;
      currentY += (targetY - currentY) * 0.08;
      if (sculptureRef.current) {
        sculptureRef.current.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
      }
      rafId = requestAnimationFrame(loop);
    };

    if (isFine) {
      window.addEventListener("mousemove", onMove, { passive: true });
      rafId = requestAnimationFrame(loop);
    }

    return () => {
      ctx.revert();
      if (isFine) {
        window.removeEventListener("mousemove", onMove);
        cancelAnimationFrame(rafId);
      }
    };
  }, []);

  const nameParts = profile.full_name.trim().split(" ");
  const firstName = (nameParts[0] || profile.full_name).toUpperCase();
  const lastName = nameParts.slice(1).join(" ").toUpperCase();

  return (
    <section
      ref={sectionRef}
      id="hero"
      className="relative flex min-h-[100svh] flex-col justify-between overflow-x-clip bg-[var(--bg-primary)] pt-[72px] pb-5 md:pt-[84px] md:pb-6"
    >
      {/* Subtle architectural crosshair background grid */}
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden"
        aria-hidden="true"
      >
        <div className="mx-auto flex h-full max-w-[1600px] justify-between px-5 md:px-10 lg:px-14">
          <div className="h-full w-px bg-[var(--border-subtle)]/50" />
          <div className="hidden h-full w-px bg-[var(--border-subtle)]/35 md:block" />
          <div className="hidden h-full w-px bg-[var(--border-subtle)]/35 lg:block" />
          <div className="h-full w-px bg-[var(--border-subtle)]/50" />
        </div>
      </div>

      {/* Atmospheric right-side sculptural monolith (positioned below top status bar for crisp contrast in both themes) */}
      <div className="hero-sculpture-frame pointer-events-none absolute right-0 top-[116px] z-0 hidden h-[68svh] w-[42vw] max-w-[600px] overflow-hidden opacity-75 lg:block xl:w-[38vw]">
        <div ref={sculptureRef} className="relative h-[112%] w-full -top-[6%]">
          <Image
            src={profile.avatar_url || "/images/hero-sculpture.jpg"}
            alt="Sculptural obsidian and titanium monolith representing Beyond the Code"
            fill
            priority
            sizes="(max-width: 1024px) 0vw, 42vw"
            className="object-cover object-center"
          />
        </div>
        <div
          className="absolute inset-0 bg-gradient-to-r from-[var(--bg-primary)] via-[var(--bg-primary)]/45 to-transparent"
          aria-hidden="true"
        />
        <div
          className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[var(--bg-primary)] to-transparent"
          aria-hidden="true"
        />
        <div
          className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[var(--bg-primary)] to-transparent"
          aria-hidden="true"
        />
      </div>

      {/* Top Editorial Status Bar */}
      <div className="relative z-10 mx-auto w-full max-w-[1600px] px-5 md:px-10 lg:px-14">
        <div className="hero-meta-reveal flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-3 text-[10px] font-medium uppercase tracking-[0.2em] text-[var(--text-muted)]">
          <div className="flex items-center gap-2.5 text-[var(--text-secondary)]">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                profile.availability_active
                  ? "bg-[var(--accent)]"
                  : "bg-[var(--text-muted)]"
              }`}
            />
            <span>{profile.availability_status}</span>
          </div>
          <div className="flex items-center gap-5 text-[var(--text-secondary)]">
            <span className="hidden sm:inline">28.1099° N, 30.7503° E</span>
            <LiveEgyptClock />
          </div>
        </div>
      </div>

      {/* Center Monumental Typography */}
      <div
        ref={headlineRef}
        className="relative z-10 mx-auto my-auto w-full max-w-[1600px] px-5 py-4 md:px-10 md:py-5 lg:px-14"
      >
        <p className="hero-meta-reveal font-display mb-4 text-[11px] font-semibold uppercase tracking-[0.26em] text-[var(--accent-ink)] md:text-xs">
          + {profile.title} — {profile.main_interest}
        </p>

        <h1 className="font-display font-medium uppercase leading-[0.86] tracking-[-0.048em] text-[var(--text-primary)]">
          <span className="mask-line block">
            <span className="hero-line-inner block text-[clamp(3.6rem,13vw,12.2rem)]">
              {firstName}
            </span>
          </span>
          {lastName ? (
            <span className="mask-line block">
              <span className="hero-line-inner block text-[clamp(3.6rem,13vw,12.2rem)] text-stroke md:pl-[10vw]">
                {lastName}
                <span className="text-[var(--accent)]" style={{ WebkitTextStroke: "0px" }}>
                  .
                </span>
              </span>
            </span>
          ) : null}
        </h1>

        {/* Mobile sculptural visual card */}
        <div className="hero-sculpture-frame relative mt-6 aspect-[16/9] w-full overflow-hidden border border-[var(--border-subtle)] lg:hidden">
          <Image
            src={profile.avatar_url || "/images/hero-sculpture.jpg"}
            alt="Sculptural obsidian and titanium monolith representing Beyond the Code"
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
        </div>

        {/* Supporting editorial statement & CTAs */}
        <div className="hero-meta-reveal mt-8 grid grid-cols-1 items-end gap-8 lg:mt-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="font-editorial text-lg font-normal leading-snug text-[var(--text-primary)] md:text-2xl">
              {profile.hero_tagline}
            </p>
            <p className="mt-2.5 max-w-lg text-sm leading-relaxed text-[var(--text-secondary)]">
              {profile.hero_intro}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 lg:col-span-6 lg:justify-end">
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
      </div>

      {/* Bottom Scroll Cue */}
      <div className="relative z-10 mx-auto w-full max-w-[1600px] px-5 md:px-10 lg:px-14">
        <div className="hero-meta-reveal flex items-center justify-between border-t border-[var(--border-subtle)] pt-4 text-[10px] font-medium uppercase tracking-[0.22em] text-[var(--text-muted)]">
          <span>Faculty of Computers &amp; Information — Minia Univ.</span>
          <a
            href="#about"
            className="group inline-flex items-center gap-2 text-[var(--text-primary)] transition-colors hover:text-[var(--accent-ink)]"
          >
            <span>Scroll to explore</span>
            <ArrowDown className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-y-1" />
          </a>
        </div>
      </div>
    </section>
  );
}
