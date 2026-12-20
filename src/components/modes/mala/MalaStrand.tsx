"use client";

import React from "react";
import type { MalaMaterial } from "@/lib/types";
import { BeadVisual } from "@/components/BeadVisual";
import { MALA_BEAD_SLOT_PX } from "./constants";

/** Two spare beads stay above the visible top so the next one is already on the string. */
const OFFSETS = [-4, -3, -2, -1, 0, 1] as const;

export function MalaStrand({
  beadIndex,
  pullY,
  material,
  accentGold,
  showSumeru,
}: {
  beadIndex: number;
  pullY: number;
  material: MalaMaterial;
  accentGold: string;
  showSumeru: boolean;
}) {
  return (
    <div
      className="relative flex flex-col items-center pointer-events-none select-none"
      style={{ transform: `translateY(-${MALA_BEAD_SLOT_PX}px)` }}
    >
      <div
        className="absolute left-1/2 top-3 bottom-3 w-[2px] -translate-x-1/2 rounded-full bg-[#F5F0E6]/45"
        aria-hidden
      />
      {OFFSETS.map((offset) => {
        const idx = beadIndex - offset;
        const dist = Math.abs(offset * MALA_BEAD_SLOT_PX + pullY);
        const near = Math.max(0, Math.min(1, 1 - dist / MALA_BEAD_SLOT_PX));
        const size = Math.round(44 + (74 - 44) * near);
        return (
          <div
            key={offset}
            className="relative flex flex-col items-center justify-center"
            style={{ height: MALA_BEAD_SLOT_PX, opacity: 0.45 + near * 0.55 }}
          >
            <div
              className="mb-1 h-[8px] w-[8px] rounded-full border border-[#E7D7B8] bg-[#F4EFE6]"
              aria-hidden
            />
            <BeadVisual
              material={material}
              size={size}
              seedIndex={Math.abs(idx) + 1}
              isSumeru={offset === 0 && showSumeru}
              accentGold={accentGold}
            />
          </div>
        );
      })}
    </div>
  );
}