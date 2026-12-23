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
      className="hairline-t bg-[var(--bg-primary)] py-24 md:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-6 md:px-10 lg:px-14">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-3">
            <p className="font-display text-xs uppercase tracking-[0.18em] text-[var(--accent-ink)]">
              05 / Beyond the Code
            </p>
          </div>
          <div className="lg:col-span-9">
            <h2 className="font-display max-w-3xl text-[clamp(2rem,4.5vw,3.5rem)] font-medium leading-[1.08] tracking-[-0.03em] text-[var(--text-primary)]">
              {profile.beyond_headline}
            </h2>

            <div className="mt-14 divide-y divide-[var(--border-subtle)] border-t border-b border-[var(--border-subtle)]">
              {profile.beyond_items.map((item, idx) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.6, delay: idx * 0.08 }}
                  className="group grid grid-cols-1 gap-4 py-9 md:grid-cols-12 md:items-baseline"
                >
                  <div className="font-display text-sm text-[var(--accent-ink)] md:col-span-2">
                    {item.index_label}
                  </div>
                  <h3 className="font-display text-2xl font-medium tracking-[-0.02em] text-[var(--text-primary)] transition-transform duration-300 group-hover:translate-x-1 md:col-span-4">
                    {item.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[var(--text-secondary)] md:col-span-6">
                    {item.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
