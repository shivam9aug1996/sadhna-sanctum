"use client";

import React from "react";
import type { DeityThemeConfig, MalaMaterial } from "@/lib/types";
import { BeadVisual } from "@/components/BeadVisual";
import { MALA_BEAD_SLOT_PX, MALA_VISIBLE_OFFSETS } from "./constants";

export function MalaStrand({
  baseBeadIndex,
  material,
  theme,
  highlightNextSumeru,
  pullProgress,
}: {
  baseBeadIndex: number;
  material: MalaMaterial;
  theme: DeityThemeConfig;
  highlightNextSumeru: boolean;
  pullProgress: number;
}) {
  return (
    <div className="relative flex flex-col items-center pointer-events-none select-none">
      <div className="absolute -inset-x-8 top-1/2 -translate-y-1/2 h-[420px] w-[min(100%,13rem)] pointer-events-none">
        <div
          className="absolute left-1/2 top-6 bottom-6 w-[3px] -translate-x-1/2 rounded-full bg-[#F5F0E6]/45"
          aria-hidden
        />
        <div
          className="absolute left-1/2 top-1/2 w-[118px] h-[118px] -translate-x-1/2 -translate-y-1/2 rounded-full border"
          style={{
            borderColor: theme.palette.accentGold,
            backgroundColor: theme.palette.auraGlow,
            transform: `translate(-50%, -50%) scale(${1 + pullProgress * 0.12})`,
            transition: "transform 80ms linear",
            boxShadow: pullProgress > 0.85 ? `0 0 24px ${theme.palette.auraGlow}` : undefined,
          }}
          aria-hidden
        />
      </div>

      {MALA_VISIBLE_OFFSETS.map((offset) => {
        const beadIndex = baseBeadIndex + offset;
        const isCenter = offset === 0;
        const isSumeru = isCenter && highlightNextSumeru;
        const opacity = Math.abs(offset) === 2 ? 0.38 : isCenter ? 1 : 0.78;

        return (
          <div
            key={`slot-${offset}`}
            className="flex flex-col items-center justify-center"
            style={{ height: MALA_BEAD_SLOT_PX, opacity }}
          >
            <div className="w-[11px] h-[7px] rounded-full bg-[#F4EFE6] border border-[#C9BFA9] mb-1" />
            <BeadVisual
              material={material}
              size={isCenter ? 72 : 46}
              seedIndex={Math.abs(beadIndex) + 1}
              isSumeru={isSumeru}
              accentGold={theme.palette.accentGold}
            />
          </div>
        );
      })}
    </div>
  );
}