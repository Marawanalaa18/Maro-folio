"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export function CinematicPreloader() {
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // Only play once per session and skip for reduced motion users
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (sessionStorage.getItem("btc-intro-played") === "1") return;

    setVisible(true);
    document.body.style.overflow = "hidden";

    const start = performance.now();
    const duration = 900;
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / duration);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(Math.round(eased * 100));
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        sessionStorage.setItem("btc-intro-played", "1");
        window.setTimeout(() => {
          setVisible(false);
          document.body.style.overflow = "";
        }, 160);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      document.body.style.overflow = "";
    };
  }, []);

  return (
    <AnimatePresence>
      {visible ? (
        <motion.div
          key="btc-preloader"
          initial={{ clipPath: "inset(0% 0% 0% 0%)" }}
          exit={{
            clipPath: "inset(0% 0% 100% 0%)",
            transition: { duration: 0.72, ease: [0.76, 0, 0.24, 1] },
          }}
          aria-hidden="true"
          className="fixed inset-0 z-[120] flex flex-col justify-between bg-[#080808] px-6 py-8 text-[#F4F1E9] md:px-12 md:py-10"
        >
          <div className="flex items-center justify-between text-[11px] font-medium uppercase tracking-[0.22em] text-[#898989]">
            <span>Marawan Alaa</span>
            <span>Portfolio — Edition</span>
          </div>

          <div className="overflow-hidden">
            <motion.p
              initial={{ y: "110%" }}
              animate={{ y: "0%" }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="font-display text-[clamp(2.4rem,9vw,8rem)] font-semibold uppercase leading-[0.9] tracking-[-0.04em]"
            >
              Beyond <span className="text-[#C5FF41]">the</span> Code
            </motion.p>
          </div>

          <div className="space-y-3">
            <div className="h-[1px] w-full bg-[#F4F1E9]/15">
              <div
                className="h-full bg-[#C5FF41] transition-[width] duration-75 ease-linear"
                style={{ width: `${progress}%` }}
              />
            </div>
            <div className="flex items-end justify-between font-display">
              <span className="text-[11px] uppercase tracking-[0.2em] text-[#898989]">
                Initializing Experience
              </span>
              <span className="text-3xl font-medium tabular-nums leading-none text-[#F4F1E9] md:text-5xl">
                {String(progress).padStart(3, "0")}
              </span>
            </div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
