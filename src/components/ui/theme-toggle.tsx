"use client";

import React, { useEffect, useState } from "react";
import { Sun, Moon, Monitor } from "lucide-react";
import { useTheme } from "@/components/providers/theme-provider";
import type { ThemePreference } from "@/lib/types";

const ORDER: ThemePreference[] = ["dark", "light", "system"];

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const cycle = () => {
    const idx = ORDER.indexOf(theme);
    const next = ORDER[(idx + 1) % ORDER.length];
    setTheme(next);
  };

  const label = !mounted
    ? "Switch theme"
    : theme === "dark"
      ? "Theme: Dark (click for Light)"
      : theme === "light"
        ? "Theme: Light (click for System)"
        : "Theme: System (click for Dark)";

  return (
    <button
      type="button"
      onClick={cycle}
      aria-label={label}
      title={label}
      className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-subtle)] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
    >
      {!mounted ? (
        <Moon className="h-3.5 w-3.5" />
      ) : theme === "dark" ? (
        <Moon className="h-3.5 w-3.5" />
      ) : theme === "light" ? (
        <Sun className="h-3.5 w-3.5" />
      ) : (
        <Monitor className="h-3.5 w-3.5" />
      )}
    </button>
  );
}
