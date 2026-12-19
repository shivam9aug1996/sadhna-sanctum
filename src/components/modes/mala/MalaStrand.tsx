"use client";

import React from "react";
import type { DeityThemeConfig, MalaMaterial } from "@/lib/types";
import { BeadVisual } from "@/components/BeadVisual";
import { MALA_BEAD_SLOT_PX } from "./constants";

const OFFSETS = [-2, -1, 0, 1, 2] as const;

export function MalaStrand({
  beadIndex,
  material,
  theme,
  showSumeru,
  pullRatio,
}: {
  beadIndex: number;
  material: MalaMaterial;
  theme: DeityThemeConfig;
  showSumeru: boolean;
  pullRatio: number;
}) {
  return (
    <div className="relative flex flex-col items-center pointer-events-none select-none">
      <div
        className="absolute left-1/2 top-2 bottom-2 w-[3px] -translate-x-1/2 rounded-full bg-[#F5F0E6]/50"
        aria-hidden
      />
      <div
        className="absolute left-1/2 top-1/2 w-[104px] h-[104px] -translate-x-1/2 -translate-y-1/2 rounded-full border pointer-events-none"
        style={{
          borderColor: theme.palette.accentGold,
          backgroundColor: theme.palette.auraGlow,
          transform: `translate(-50%, -50%) scale(${1 + pullRatio * 0.1})`,
        }}
        aria-hidden
      />

      {OFFSETS.map((offset) => {
        const idx = beadIndex + offset;
        const center = offset === 0;
        const sumeru = center && showSumeru;
        return (
          <div
            key={offset}
            className="flex flex-col items-center justify-center"
            style={{
              height: MALA_BEAD_SLOT_PX,
              opacity: Math.abs(offset) === 2 ? 0.4 : center ? 1 : 0.8,
            }}
          >
            <div className="w-[11px] h-[7px] rounded-full bg-[#F4EFE6] border border-[#C9BFA9] mb-1" />
            <BeadVisual
              material={material}
              size={center ? 70 : 46}
              seedIndex={Math.abs(idx) + 1}
              isSumeru={sumeru}
              accentGold={theme.palette.accentGold}
            />
          </div>
        );
      })}
    </div>
  );
}