"use client";

import React from "react";
import type { DeityThemeConfig } from "@/lib/types";

export function SanctumBackground({
  theme,
  currentBead,
  targetPerRound,
}: {
  theme: DeityThemeConfig;
  currentBead: number;
  targetPerRound: number;
}) {
  const rotation = (currentBead / Math.max(1, targetPerRound)) * 360;

  return (
    <div className="absolute inset-0 pointer-events-none flex items-center justify-center overflow-hidden">
      <div
        className="w-[min(72vw,260px)] h-[min(72vw,260px)] rounded-full blur-3xl opacity-40 transition-colors duration-700"
        style={{ backgroundColor: theme.palette.auraGlow }}
      />
      <svg
        width="260"
        height="260"
        viewBox="0 0 340 340"
        className="absolute opacity-[0.35] transition-transform duration-700 ease-out"
        style={{ transform: `rotate(${rotation}deg)` }}
        aria-hidden
      >
        <circle cx="170" cy="170" r="156" stroke={theme.palette.mandalaStroke} strokeWidth="1.2" fill="none" />
        <circle
          cx="170"
          cy="170"
          r="124"
          stroke={theme.palette.mandalaStroke}
          strokeWidth="1"
          strokeDasharray="4 6"
          fill="none"
        />
        <polygon points="170,32 290,238 50,238" stroke={theme.palette.mandalaStroke} strokeWidth="1.1" fill="none" />
        <polygon points="170,308 290,102 50,102" stroke={theme.palette.mandalaStroke} strokeWidth="1.1" fill="none" />
      </svg>
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 70% 55% at 50% 45%, transparent 0%, transparent 45%, rgba(8,5,4,0.55) 100%)",
        }}
        aria-hidden
      />
    </div>
  );
}