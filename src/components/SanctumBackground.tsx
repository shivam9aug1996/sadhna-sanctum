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
        className="w-[340px] h-[340px] rounded-full blur-2xl opacity-80 transition-colors duration-700"
        style={{ backgroundColor: theme.palette.auraGlow }}
      />
      <svg
        width="340"
        height="340"
        viewBox="0 0 340 340"
        className="absolute transition-transform duration-500 ease-out"
        style={{ transform: `rotate(${rotation}deg)` }}
      >
        <circle
          cx="170"
          cy="170"
          r="156"
          stroke={theme.palette.mandalaStroke}
          strokeWidth="1.2"
          fill="none"
        />
        <circle
          cx="170"
          cy="170"
          r="124"
          stroke={theme.palette.mandalaStroke}
          strokeWidth="1"
          strokeDasharray="4 6"
          fill="none"
        />
        <polygon
          points="170,32 290,238 50,238"
          stroke={theme.palette.mandalaStroke}
          strokeWidth="1.1"
          fill="none"
        />
        <polygon
          points="170,308 290,102 50,102"
          stroke={theme.palette.mandalaStroke}
          strokeWidth="1.1"
          fill="none"
        />
      </svg>
    </div>
  );
}
