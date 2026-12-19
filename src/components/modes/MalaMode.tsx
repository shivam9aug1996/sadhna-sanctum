"use client";

import React, { useCallback, useRef, useState } from "react";
import type { DeityThemeConfig, MalaMaterial } from "@/lib/types";
import { BeadVisual } from "../BeadVisual";

const BEAD_SLOT_PX = 82;
/** Release pull must pass ~90% of one bead slot. */
const PULL_THRESHOLD_PX = Math.floor(BEAD_SLOT_PX * 0.9);
const TAP_MAX_MOVE_PX = 6;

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
  const [strandY, setStrandY] = useState(0);
  const [smooth, setSmooth] = useState(false);
  const startYRef = useRef<number | null>(null);
  const deltaRef = useRef(0);
  const busyRef = useRef(false);
  const strandRef = useRef<HTMLDivElement>(null);
  const onIncrementRef = useRef(onIncrement);
  onIncrementRef.current = onIncrement;

  const finishAdvance = useCallback(() => {
    setSmooth(false);
    setStrandY(0);
    busyRef.current = false;
    onIncrementRef.current();
  }, []);

  const runAdvanceAnimation = useCallback(
    (fromY: number) => {
      if (busyRef.current) return;
      busyRef.current = true;
      setSmooth(true);
      setStrandY(fromY);

      const targetY = fromY + BEAD_SLOT_PX;
      const node = strandRef.current;

      requestAnimationFrame(() => setStrandY(targetY));

      let done = false;
      const complete = () => {
        if (done) return;
        done = true;
        window.clearTimeout(fallback);
        node?.removeEventListener("transitionend", onTransitionEnd);
        finishAdvance();
      };

      const onTransitionEnd = (ev: TransitionEvent) => {
        if (ev.propertyName !== "transform") return;
        complete();
      };

      const fallback = window.setTimeout(complete, 380);
      node?.addEventListener("transitionend", onTransitionEnd);
    },
    [finishAdvance],
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (busyRef.current) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    startYRef.current = e.clientY;
    deltaRef.current = 0;
    setSmooth(false);
    setStrandY(0);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (busyRef.current || startYRef.current === null) return;
    e.preventDefault();
    const delta = Math.max(0, Math.min(160, e.clientY - startYRef.current));
    deltaRef.current = delta;
    setStrandY(delta);
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (busyRef.current) return;
    if (startYRef.current === null) return;

    e.preventDefault();
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      /* already released */
    }

    const delta = deltaRef.current;
    startYRef.current = null;
    deltaRef.current = 0;

    if (delta >= PULL_THRESHOLD_PX) {
      runAdvanceAnimation(delta);
      return;
    }

    if (delta <= TAP_MAX_MOVE_PX) {
      runAdvanceAnimation(0);
      return;
    }

    setSmooth(true);
    setStrandY(0);
    window.setTimeout(() => setSmooth(false), 160);
  };

  const isNextSumeru = currentBead + 1 >= targetPerRound;
  const pullProgress = Math.min(1, strandY / BEAD_SLOT_PX);

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className="relative w-full h-full flex items-center justify-center select-none touch-none cursor-grab active:cursor-grabbing"
      style={{ touchAction: "none" }}
    >
      <div
        className="absolute w-[108px] h-[108px] rounded-full border transition-transform duration-150"
        style={{
          borderColor: theme.palette.accentGold,
          backgroundColor: theme.palette.auraGlow,
          transform: `scale(${1 + pullProgress * 0.14})`,
        }}
      />

      <div className="absolute w-[3px] h-[84%] rounded-full bg-[#F5F0E6]/50" />

      <div
        ref={strandRef}
        className="flex flex-col items-center justify-center"
        style={{
          transform: `translateY(${strandY}px)`,
          transition: smooth ? "transform 260ms cubic-bezier(0.22, 1, 0.36, 1)" : "none",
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

      <p className="absolute bottom-3 text-xs tracking-wide text-center px-4" style={{ color: theme.palette.textMuted }}>
        Tap center or pull one full bead down, then release
      </p>
    </div>
  );
}