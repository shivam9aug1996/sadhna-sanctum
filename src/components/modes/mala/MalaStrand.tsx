"use client";

import React from "react";
import type { MalaMaterial } from "@/lib/types";
import { BeadVisual } from "@/components/BeadVisual";
import { MALA_BEAD_SLOT_PX } from "./constants";

const OFFSETS = [-1, 0, 1] as const;

export function MalaStrand({
  beadIndex,
  material,
  accentGold,
  showSumeru,
}: {
  beadIndex: number;
  material: MalaMaterial;
  accentGold: string;
  showSumeru: boolean;
}) {
  return (
    <div className="relative flex flex-col items-center pointer-events-none select-none">
      <div
        className="absolute left-1/2 top-3 bottom-3 w-[2px] -translate-x-1/2 rounded-full bg-[#F5F0E6]/45"
        aria-hidden
      />
      {OFFSETS.map((offset) => {
        const center = offset === 0;
        const idx = beadIndex + offset;
        return (
          <div
            key={offset}
            className="relative flex flex-col items-center justify-center"
            style={{ height: MALA_BEAD_SLOT_PX, opacity: center ? 1 : 0.72 }}
          >
            <div
              className="mb-1 h-[8px] w-[8px] rounded-full border border-[#E7D7B8] bg-[#F4EFE6]"
              aria-hidden
            />
            <BeadVisual
              material={material}
              size={center ? 72 : 46}
              seedIndex={Math.abs(idx) + 1}
              isSumeru={center && showSumeru}
              accentGold={accentGold}
            />
          </div>
        );
      })}
    </div>
  );
}