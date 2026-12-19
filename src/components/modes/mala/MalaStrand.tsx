"use client";

import React from "react";
import type { DeityThemeConfig, MalaMaterial } from "@/lib/types";
import { BeadVisual } from "@/components/BeadVisual";
import { MALA_BEAD_SLOT_PX } from "./constants";

/** Three beads only — keeps the strand inside the practice pad (no overlap with dock). */
const OFFSETS = [-1, 0, 1] as const;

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
    <div className="relative flex flex-col items-center pointer-events-none select-none py-2">
      <div
        className="absolute left-1/2 top-4 bottom-4 w-[2px] -translate-x-1/2 rounded-full bg-gradient-to-b from-transparent via-[#F5F0E6]/55 to-transparent"
        aria-hidden
      />

      {OFFSETS.map((offset) => {
        const idx = beadIndex + offset;
        const center = offset === 0;
        const sumeru = center && showSumeru;

        return (
          <div
            key={offset}
            className="relative flex flex-col items-center justify-center"
            style={{
              height: MALA_BEAD_SLOT_PX,
              opacity: center ? 1 : 0.55,
              transform: center ? "scale(1)" : "scale(0.92)",
              transition: "opacity 200ms ease",
            }}
          >
            {center && (
              <div
                className="absolute left-1/2 top-1/2 w-[108px] h-[108px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 pointer-events-none transition-transform duration-100"
                style={{
                  borderColor: theme.palette.accentGold,
                  backgroundColor: theme.palette.auraGlow,
                  boxShadow: `0 0 32px ${theme.palette.auraGlow}`,
                  transform: `translate(-50%, -50%) scale(${1 + pullRatio * 0.08})`,
                }}
                aria-hidden
              />
            )}
            {!center && (
              <div className="w-[9px] h-[6px] rounded-full bg-[#F4EFE6]/90 border border-[#C9BFA9]/80 mb-1" />
            )}
            <BeadVisual
              material={material}
              size={center ? 76 : 40}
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