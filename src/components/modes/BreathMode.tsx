"use client";

import React, { useEffect, useState } from "react";
import type { DeityThemeConfig } from "@/lib/types";

export function BreathMode({
  onIncrement,
  theme,
}: {
  onIncrement: () => void;
  theme: DeityThemeConfig;
}) {
  const [inhaling, setInhaling] = useState(true);

  useEffect(() => {
    const id = setInterval(() => {
      setInhaling((prev) => {
        if (!prev) onIncrement();
        return !prev;
      });
    }, 4000);
    return () => clearInterval(id);
  }, [onIncrement]);

  return (
    <div className="flex flex-col items-center justify-center gap-8 text-center">
      <div
        className="w-44 h-44 rounded-full flex items-center justify-center border transition-transform duration-[4000ms] ease-in-out"
        style={{
          borderColor: theme.palette.accentGold,
          backgroundColor: theme.palette.auraGlow,
          transform: inhaling ? "scale(1.22)" : "scale(0.84)",
        }}
      >
        <span className="text-5xl">🪷</span>
      </div>
      <div>
        <p className="text-lg font-semibold" style={{ color: theme.palette.accentGold }}>
          {inhaling ? "Inhale • श्वास लें" : "Exhale • श्वास छोड़ें"}
        </p>
        <p className="text-xs mt-1" style={{ color: theme.palette.textMuted }}>
          Auto-advances 1 bead after every 8-second breath cycle
        </p>
      </div>
    </div>
  );
}
