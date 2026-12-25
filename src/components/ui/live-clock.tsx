"use client";

import React, { useEffect, useState } from "react";

export function LiveEgyptClock() {
  const [timeStr, setTimeStr] = useState<string>("");

  useEffect(() => {
    const format = () => {
      try {
        const now = new Date();
        const formatted = new Intl.DateTimeFormat("en-GB", {
          timeZone: "Africa/Cairo",
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        }).format(now);
        setTimeStr(`${formatted} EET`);
      } catch {
        setTimeStr("EGYPT");
      }
    };
    format();
    const id = window.setInterval(format, 30000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <span className="font-display tabular-nums tracking-[0.16em]">
      {timeStr || "--:-- EET"}
    </span>
  );
}
