"use client";

import React, { useRef, useState } from "react";
import type { DeityThemeConfig, MalaMaterial } from "@/lib/types";
import { BeadVisual } from "../BeadVisual";

/** Vertical slot per bead in the strand (px). */
const BEAD_SLOT_PX = 82;
/** Downward pull required before a drag counts as one bead (px). */
const PULL_THRESHOLD_PX = 72;
/** Max movement treated as a tap, not a drag (px). */
const TAP_MAX_MOVE_PX = 8;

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
  const [advanceY, setAdvanceY] = useState(0);
  const startYRef = useRef<number | null>(null);
  const deltaRef = useRef(0);
  const countedRef = useRef(false);

  const commitIncrement = () => {
    if (countedRef.current) return;
    countedRef.current = true;
    setAdvanceY(BEAD_SLOT_PX * 0.65);
    onIncrement();
    window.setTimeout(() => {
      setAdvanceY(0);
      setDragY(0);
    }, 220);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    startYRef.current = e.clientY;
    deltaRef.current = 0;
    countedRef.current = false;
    setDragY(0);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (startYRef.current === null) return;
    const delta = Math.max(-12, Math.min(120, e.clientY - startYRef.current));
    deltaRef.current = delta;
    setDragY(delta);
  };

  const handlePointerUp = () => {
    if (startYRef.current === null) return;

    const delta = deltaRef.current;
    const abs = Math.abs(delta);

    if (!countedRef.current) {
      if (delta >= PULL_THRESHOLD_PX) {
        commitIncrement();
      } else if (abs <= TAP_MAX_MOVE_PX) {
        setDragY(20);
        commitIncrement();
      } else {
        setDragY(0);
      }
    } else {
      setDragY(0);
    }

    startYRef.current = null;
    deltaRef.current = 0;
  };

  const isNextSumeru = currentBead + 1 >= targetPerRound;
  const strandY = dragY * 0.65 + advanceY;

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
        className="flex flex-col items-center justify-center ease-out"
        style={{
          transform: `translateY(${strandY}px)`,
          transition: advanceY > 0 ? "transform 200ms ease-out" : "transform 120ms ease-out",
        }}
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
                key={`bead-${beadIdx}-${material}`}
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
        Tap center bead or pull down past one bead
      </p>
    </div>
  );
}