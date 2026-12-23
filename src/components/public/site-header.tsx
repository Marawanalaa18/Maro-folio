"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { ThemeToggle } from "@/components/ui/theme-toggle";

interface SiteHeaderProps {
  brandName: string;
}

const NAV_ITEMS = [
  { href: "/#about", id: "about", label: "About" },
  { href: "/#skills", id: "skills", label: "Skills" },
  { href: "/#projects", id: "projects", label: "Work" },
  { href: "/#timeline", id: "timeline", label: "Timeline" },
  { href: "/#beyond", id: "beyond", label: "Beyond" },
  { href: "/#contact", id: "contact", label: "Contact" },
];

export function SiteHeader({ brandName }: SiteHeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState<string>("");
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 32);

      // Clear active highlight when near the top hero
      if (window.scrollY < 260) {
        setActiveId("");
        return;
      }

      // Highlight Contact when scrolled to the bottom of the page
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

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
        scrolled
          ? "border-b border-[var(--border-subtle)] bg-[var(--bg-primary)]/95 backdrop-blur-md"
          : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-6 md:h-20 md:px-10 lg:px-14">
        {/* Brand */}
        <Link
          href="/"
          className="group flex items-center gap-2.5 text-[var(--text-primary)]"
        >
          <span
            className="inline-block h-2 w-2 rounded-full bg-[var(--accent)] transition-transform duration-300 group-hover:scale-125"
            aria-hidden="true"
          />
          <span className="font-display text-sm font-semibold uppercase tracking-[0.14em]">
            {brandName}
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 md:flex"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeId === item.id;
            return (
              <Link
                key={item.id}
                href={item.href}
                className={`relative py-1 text-xs font-medium uppercase tracking-[0.12em] transition-colors ${
                  isActive
                    ? "text-[var(--text-primary)]"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {item.label}
                {isActive ? (
                  <motion.span
                    layoutId="nav-active-indicator"
                    className="absolute inset-x-0 -bottom-0.5 h-[1.5px] bg-[var(--accent)]"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                ) : null}
              </Link>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <Link
            href="/admin"
            className="hidden items-center gap-1 border border-[var(--border-subtle)] px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] sm:inline-flex"
          >
            Admin
            <ArrowUpRight className="h-3 w-3" />
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className="inline-flex h-8 w-8 items-center justify-center border border-[var(--border-subtle)] text-[var(--text-primary)] md:hidden"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen ? (
          <motion.nav
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            aria-label="Mobile navigation"
            className="overflow-hidden border-b border-[var(--border-subtle)] bg-[var(--bg-primary)] md:hidden"
          >
            <div className="flex flex-col px-6 py-6">
              {NAV_ITEMS.map((item, idx) => (
                <Link
                  key={item.id}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-between border-b border-[var(--border-subtle)] py-3.5 text-sm font-medium uppercase tracking-[0.12em] text-[var(--text-primary)]"
                >
                  <span>{item.label}</span>
                  <span className="font-display text-xs text-[var(--text-muted)]">
                    0{idx + 1}
                  </span>
                </Link>
              ))}
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="mt-4 inline-flex items-center justify-between py-2 text-xs font-medium uppercase tracking-[0.12em] text-[var(--accent-ink)]"
              >
                <span>Admin CMS</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
