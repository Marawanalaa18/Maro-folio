"use client";

import React from "react";
import { motion } from "framer-motion";
import type { Profile } from "@/lib/types";

interface BeyondSectionProps {
  profile: Profile;
}

export function BeyondSection({ profile }: BeyondSectionProps) {
  return (
    <section
      id="beyond"
      className="hairline-t relative overflow-x-clip bg-[var(--bg-primary)] py-28 md:py-40"
    >
      <div className="mx-auto max-w-[1600px] px-5 md:px-10 lg:px-14">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-3">
            <p className="font-display text-xs font-semibold uppercase tracking-[0.22em] text-[var(--accent-ink)]">
              05 / Beyond the Code
            </p>
            <div className="mt-5 h-px w-14 bg-[var(--accent)]" />
          </div>
          <div className="lg:col-span-9">
            <h2 className="font-display max-w-4xl text-[clamp(2.1rem,4.8vw,4.2rem)] font-medium leading-[1.04] tracking-[-0.035em] text-[var(--text-primary)]">
              {profile.beyond_headline}
            </h2>
          </div>
        </div>

        <div className="mt-20 divide-y divide-[var(--border-subtle)] border-t border-b border-[var(--border-subtle)]">
          {profile.beyond_items.map((item, idx) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 0.65,
                delay: idx * 0.08,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="group grid grid-cols-1 items-baseline gap-6 py-10 transition-colors hover:bg-[var(--bg-secondary)]/50 md:grid-cols-12 md:px-4"
            >
              <span className="font-display text-5xl font-medium leading-none tracking-[-0.04em] text-stroke transition-all duration-300 group-hover:text-[var(--accent)] md:col-span-2 md:text-6xl">
                {item.index_label}
              </span>
              <h3 className="font-display text-2xl font-medium uppercase tracking-[-0.025em] text-[var(--text-primary)] transition-transform duration-300 group-hover:translate-x-2 md:col-span-4 md:text-3xl">
                {item.title}
              </h3>
              <p className="text-sm leading-relaxed text-[var(--text-secondary)] md:col-span-6 md:text-base">
                {item.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
