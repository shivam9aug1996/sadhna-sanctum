"use client";

import React, { useRef, useState } from "react";
import type { DeityThemeConfig, MalaMaterial } from "@/lib/types";
import { BeadVisual } from "../BeadVisual";

export function MalaMode({
  onIncrement,
  material,
  theme,
  currentBead,
  targetPerRound,
}: {
  onIncrement: () => void;
  material: MalaMaterial;
  theme: DeityThemeConfig;
  currentBead: number;
  targetPerRound: number;
}) {
  const [dragY, setDragY] = useState(0);
  const startYRef = useRef<number | null>(null);
  const triggeredRef = useRef(false);

  const handlePointerDown = (e: React.PointerEvent) => {
    startYRef.current = e.clientY;
    triggeredRef.current = false;
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (startYRef.current === null) return;
    const delta = Math.max(-20, Math.min(100, e.clientY - startYRef.current));
    setDragY(delta);
    if (delta > 48 && !triggeredRef.current) {
      triggeredRef.current = true;
      onIncrement();
    }
  };

  const handlePointerUp = () => {
    if (startYRef.current !== null && !triggeredRef.current && Math.abs(dragY) < 12) {
      setDragY(22);
      onIncrement();
      setTimeout(() => setDragY(0), 120);
    } else {
      setDragY(0);
    }
    startYRef.current = null;
    triggeredRef.current = false;
  };

  const isNextSumeru = currentBead + 1 >= targetPerRound;

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className="relative w-full h-full flex items-center justify-center select-none touch-none cursor-grab active:cursor-grabbing"
    >
      {/* Focal Halo */}
      <div
        className="absolute w-[108px] h-[108px] rounded-full border transition-transform duration-150"
        style={{
          borderColor: theme.palette.accentGold,
          backgroundColor: theme.palette.auraGlow,
          transform: `scale(${1 + Math.min(0.18, dragY / 280)})`,
        }}
      />

      {/* Silk Thread */}
      <div className="absolute w-[3px] h-[84%] rounded-full bg-[#F5F0E6]/50" />

      {/* Bead Strand */}
      <div
        className="flex flex-col items-center justify-center transition-transform duration-150 ease-out"
        style={{ transform: `translateY(${dragY * 0.65}px)` }}
      >
        {[-2, -1, 0, 1, 2].map((offset) => {
          const beadIdx = currentBead + offset;
          const isCenter = offset === 0;
          const isSumeru = isCenter && isNextSumeru;
          return (
            <div
              key={offset}
              className="flex flex-col items-center justify-center h-[82px]"
              style={{ opacity: Math.abs(offset) === 2 ? 0.42 : isCenter ? 1 : 0.85 }}
            >
              <div className="w-[11px] h-[7px] rounded-full bg-[#F4EFE6] border border-[#C9BFA9] mb-1" />
              <BeadVisual
                material={material}
                size={isCenter ? 68 : 48}
                seedIndex={Math.abs(beadIdx) + 1}
                isSumeru={isSumeru}
                accentGold={theme.palette.accentGold}
              />
            </div>
          );
        })}
      </div>

      <p className="absolute bottom-3 text-xs tracking-wide" style={{ color: theme.palette.textMuted }}>
        Tap or pull bead downward
      </p>
    </div>
  );
}
