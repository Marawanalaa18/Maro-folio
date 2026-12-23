"use client";

import React from "react";
import Link from "next/link";
import { ArrowUp, ArrowUpRight } from "lucide-react";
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
    <footer className="hairline-t bg-[var(--bg-primary)]">
      <div className="mx-auto max-w-[1440px] px-6 py-16 md:px-10 md:py-20 lg:px-14">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="flex items-center gap-2.5">
              <span
                className="inline-block h-2 w-2 rounded-full bg-[var(--accent)]"
                aria-hidden="true"
              />
              <span className="font-display text-sm font-semibold uppercase tracking-[0.14em] text-[var(--text-primary)]">
                {brandName}
              </span>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[var(--text-secondary)]">
              {footerNote}
            </p>
          </div>

          <div className="md:col-span-3">
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--text-muted)]">
              Navigation
            </p>
            <ul className="mt-4 space-y-2.5 text-sm">
              {[
                { label: "About", href: "/#about" },
                { label: "Skills", href: "/#skills" },
                { label: "Selected Work", href: "/#projects" },
                { label: "Timeline", href: "/#timeline" },
                { label: "Beyond the Code", href: "/#beyond" },
                { label: "Contact", href: "/#contact" },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2">
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--text-muted)]">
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

          <div className="flex flex-col items-start justify-between md:col-span-2 md:items-end">
            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Back to top"
              className="group inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-strong)] text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-[#0A0A0A]"
            >
              <ArrowUp className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5" />
            </button>
          </div>
        </div>

        <div className="hairline-t mt-14 flex flex-col gap-3 pt-6 text-xs text-[var(--text-muted)] sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {fullName}. All rights reserved.
          </p>
          <p className="font-display uppercase tracking-[0.12em]">
            Minia, Egypt
          </p>
        </div>
      </div>
    </footer>
  );
}
