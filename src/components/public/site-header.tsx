"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { LiveEgyptClock } from "@/components/ui/live-clock";

interface SiteHeaderProps {
  brandName: string;
}

const NAV_ITEMS = [
  { href: "/#about", id: "about", num: "01", label: "About" },
  { href: "/#skills", id: "skills", num: "02", label: "Skills" },
  { href: "/#projects", id: "projects", num: "03", label: "Work" },
  { href: "/#timeline", id: "timeline", num: "04", label: "Journey" },
  { href: "/#contact", id: "contact", num: "05", label: "Contact" },
];

export function SiteHeader({ brandName }: SiteHeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState<string>("");
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);

      if (window.scrollY < 260) {
        setActiveId("");
        return;
      }

      const nearBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 120;
      if (nearBottom) {
        setActiveId("contact");
        return;
      }

      const probe = window.scrollY + window.innerHeight * 0.35;
      let current = "";
      for (const item of NAV_ITEMS) {
        const el = document.getElementById(item.id);
        if (el && el.offsetTop <= probe) {
          current = item.id;
        }
      }
      setActiveId(current);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
          scrolled
            ? "border-b border-[var(--border-subtle)] bg-[var(--bg-primary)]/95 backdrop-blur-md"
            : "bg-transparent"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between px-5 md:h-[72px] md:px-10 lg:px-14">
          {/* Brand Initials + Wordmark */}
          <Link
            href="/"
            className="group flex items-center gap-3 text-[var(--text-primary)]"
          >
            <span className="inline-flex h-7 w-7 items-center justify-center border border-[var(--border-strong)] font-display text-[10px] font-bold tracking-[0.06em] transition-colors group-hover:border-[var(--accent)] group-hover:bg-[var(--accent)] group-hover:text-[#080808]">
              MA
            </span>
            <span className="hidden font-display text-[11px] font-semibold uppercase tracking-[0.2em] sm:inline">
              {brandName}
            </span>
          </Link>

          {/* Minimal Centered Nav */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-7 lg:flex"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeId === item.id;
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  className={`group relative flex items-center gap-1.5 py-1 text-[11px] font-medium uppercase tracking-[0.16em] transition-colors ${
                    isActive
                      ? "text-[var(--text-primary)]"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <span className="font-display text-[9px] text-[var(--text-muted)] transition-colors group-hover:text-[var(--accent-ink)]">
                    {item.num}
                  </span>
                  <span>{item.label}</span>
                  {isActive ? (
                    <motion.span
                      layoutId="nav-active-rail"
                      className="absolute inset-x-0 -bottom-0.5 h-[1.5px] bg-[var(--accent)]"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    />
                  ) : null}
                </Link>
              );
            })}
          </nav>

          {/* Right Utilities */}
          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 border-r border-[var(--border-subtle)] pr-4 text-[10px] uppercase text-[var(--text-muted)] xl:flex">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
              <LiveEgyptClock />
            </div>
            <ThemeToggle />
            <Link
              href="/admin"
              className="hidden items-center gap-1 border border-[var(--border-subtle)] px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.16em] text-[var(--text-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent-ink)] sm:inline-flex"
            >
              CMS
              <ArrowUpRight className="h-3 w-3" />
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              className="inline-flex h-8 w-8 items-center justify-center border border-[var(--border-strong)] text-[var(--text-primary)] lg:hidden"
            >
              {mobileOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Full-Screen Cinematic Mobile Menu Overlay */}
      <AnimatePresence>
        {mobileOpen ? (
          <motion.div
            key="mobile-overlay"
            initial={{ clipPath: "inset(0% 0% 100% 0%)" }}
            animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
            exit={{ clipPath: "inset(0% 0% 100% 0%)" }}
            transition={{ duration: 0.45, ease: [0.76, 0, 0.24, 1] }}
            className="fixed inset-0 z-50 flex flex-col justify-between bg-[#080808] px-6 py-6 text-[#F4F1E9] lg:hidden"
          >
            <div className="flex items-center justify-between border-b border-[#F4F1E9]/10 pb-4">
              <span className="font-display text-xs font-semibold uppercase tracking-[0.2em]">
                {brandName}
              </span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
                className="inline-flex h-9 w-9 items-center justify-center border border-[#F4F1E9]/25 text-[#F4F1E9]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <nav aria-label="Mobile navigation" className="my-auto space-y-2">
              {NAV_ITEMS.map((item, idx) => (
                <motion.div
                  key={item.id}
                  initial={{ y: 28, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{
                    duration: 0.4,
                    delay: 0.08 + idx * 0.05,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  <Link
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="group flex items-baseline gap-4 border-b border-[#F4F1E9]/10 py-3"
                  >
                    <span className="font-display text-xs text-[#C5FF41]">
                      {item.num}
                    </span>
                    <span className="font-display text-4xl font-medium uppercase tracking-[-0.03em] text-[#F4F1E9] transition-transform duration-200 group-hover:translate-x-2">
                      {item.label}
                    </span>
                  </Link>
                </motion.div>
              ))}
            </nav>

            <div className="flex items-center justify-between border-t border-[#F4F1E9]/10 pt-4 text-[11px] uppercase tracking-[0.18em] text-[#898989]">
              <LiveEgyptClock />
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center gap-1 text-[#C5FF41]"
              >
                Admin CMS
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
