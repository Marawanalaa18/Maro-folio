"use client";

import React from "react";
import Link from "next/link";
import { ArrowUp, ArrowUpRight } from "lucide-react";
import { motion } from "framer-motion";
import { LiveEgyptClock } from "@/components/ui/live-clock";
import type { SocialLink } from "@/lib/types";

interface SiteFooterProps {
  brandName: string;
  fullName: string;
  footerNote: string;
  socialLinks: SocialLink[];
}

export function SiteFooter({
  brandName,
  fullName,
  footerNote,
  socialLinks,
}: SiteFooterProps) {
  const year = new Date().getFullYear();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="hairline-t overflow-x-clip bg-[var(--bg-primary)] pt-20 pb-8">
      <div className="mx-auto max-w-[1600px] px-5 md:px-10 lg:px-14">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="font-display text-xs font-semibold uppercase tracking-[0.2em] text-[var(--text-primary)]">
              {brandName}
            </p>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[var(--text-secondary)]">
              {footerNote}
            </p>
            <div className="mt-6 flex items-center gap-2 text-[11px] uppercase text-[var(--text-muted)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
              <span>Minia, Egypt ·</span>
              <LiveEgyptClock />
            </div>
          </div>

          <div className="md:col-span-3">
            <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[var(--text-muted)]">
              Index
            </p>
            <ul className="mt-4 space-y-2.5 text-sm">
              {[
                { label: "About", href: "/#about" },
                { label: "Technical Stack", href: "/#skills" },
                { label: "Case Studies", href: "/#projects" },
                { label: "Journey", href: "/#timeline" },
                { label: "Beyond the Code", href: "/#beyond" },
                { label: "Contact", href: "/#contact" },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-[var(--text-secondary)] transition-colors hover:text-[var(--accent-ink)]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2">
            <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[var(--text-muted)]">
              Connect
            </p>
            <ul className="mt-4 space-y-2.5 text-sm">
              {socialLinks.map((link) => (
                <li key={link.id}>
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[var(--text-secondary)] transition-colors hover:text-[var(--accent-ink)]"
                  >
                    {link.label}
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </li>
              ))}
              <li>
                <Link
                  href="/admin"
                  className="text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
                >
                  Admin CMS
                </Link>
              </li>
            </ul>
          </div>

          <div className="flex flex-col items-start md:col-span-2 md:items-end">
            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Back to top"
              className="group inline-flex h-14 w-14 items-center justify-center rounded-full border border-[var(--border-strong)] text-[var(--text-primary)] transition-all duration-300 hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-[#080808]"
            >
              <ArrowUp className="h-5 w-5 transition-transform duration-300 group-hover:-translate-y-1" />
            </button>
          </div>
        </div>

        {/* Monumental Closing Wordmark */}
        <motion.div
          initial={{ y: 36, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          className="hairline-t mt-20 pt-8 select-none"
          aria-hidden="true"
        >
          <p className="font-display text-center text-[clamp(2.8rem,11.8vw,11.6rem)] font-semibold uppercase leading-[0.82] tracking-[-0.05em] text-[var(--text-primary)]">
            {fullName}
            <span className="text-[var(--accent)]">.</span>
          </p>
        </motion.div>

        <div className="hairline-t mt-8 flex flex-col gap-3 pt-5 text-[11px] uppercase tracking-[0.14em] text-[var(--text-muted)] sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} {fullName}</p>
          <p>{brandName}</p>
        </div>
      </div>
    </footer>
  );
}
