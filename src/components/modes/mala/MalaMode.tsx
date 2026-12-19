"use client";

import React, { useCallback, useRef, useState } from "react";
import type { DeityThemeConfig, MalaMaterial } from "@/lib/types";
import { applyStrandY, slideStrandDown, snapStrandHome } from "./animations";
import { MALA_BEAD_SLOT_PX, MALA_PULL_COMMIT_PX, MALA_TAP_MAX_MOVE_PX } from "./constants";
import { MalaStrand } from "./MalaStrand";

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
  const strandRef = useRef<HTMLDivElement>(null);
  const busyRef = useRef(false);
  const pointerIdRef = useRef<number | null>(null);
  const startYRef = useRef(0);
  const yRef = useRef(0);
  const maxPullRef = useRef(0);
  const incrementRef = useRef(onIncrement);
  incrementRef.current = onIncrement;

  const [pullRatio, setPullRatio] = useState(0);

  const showSumeru = currentBead + 1 >= targetPerRound;

  const countOneJapa = useCallback(async (fromY: number) => {
    const el = strandRef.current;
    if (!el || busyRef.current) return;
    busyRef.current = true;
    try {
      await slideStrandDown(el, fromY);
      incrementRef.current();
      applyStrandY(el, 0);
    } finally {
      yRef.current = 0;
      maxPullRef.current = 0;
      setPullRatio(0);
      busyRef.current = false;
    }
  }, []);

  const onPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (busyRef.current) return;
    e.preventDefault();
    (e.currentTarget as HTMLButtonElement).setPointerCapture(e.pointerId);
    pointerIdRef.current = e.pointerId;
    startYRef.current = e.clientY;
    yRef.current = 0;
    maxPullRef.current = 0;
    setPullRatio(0);
    if (strandRef.current) applyStrandY(strandRef.current, 0);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (busyRef.current || pointerIdRef.current !== e.pointerId) return;
    const down = Math.max(0, e.clientY - startYRef.current);
    maxPullRef.current = Math.max(maxPullRef.current, down);
    const y = Math.min(down, MALA_BEAD_SLOT_PX);
    yRef.current = y;
    setPullRatio(y / MALA_BEAD_SLOT_PX);
    if (strandRef.current) applyStrandY(strandRef.current, y);
  };

  const onPointerUp = async (e: React.PointerEvent<HTMLButtonElement>) => {
    if (pointerIdRef.current !== e.pointerId) return;
    pointerIdRef.current = null;
    try {
      (e.currentTarget as HTMLButtonElement).releasePointerCapture(e.pointerId);
    } catch {
      /* noop */
    }

    if (busyRef.current) return;

    const pull = maxPullRef.current;
    const y = yRef.current;

    if (pull <= MALA_TAP_MAX_MOVE_PX) {
      void countOneJapa(0);
      return;
    }

    if (pull >= MALA_PULL_COMMIT_PX) {
      void countOneJapa(y);
      return;
    }

    const el = strandRef.current;
    if (el && y > 0) {
      busyRef.current = true;
      try {
        await snapStrandHome(el, y);
      } finally {
        yRef.current = 0;
        maxPullRef.current = 0;
        setPullRatio(0);
        busyRef.current = false;
      }
    }
  };

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center">
      <button
        type="button"
        className="relative flex flex-col items-center justify-center w-[min(100%,240px)] h-[min(100%,420px)] border-0 bg-transparent p-0 cursor-pointer touch-none select-none"
        style={{ touchAction: "none", WebkitTapHighlightColor: "transparent" }}
        aria-label={`Count japa on bead ${currentBead + 1} of ${targetPerRound}. Tap or pull the bead downward.`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <div ref={strandRef} className="will-change-transform">
          <MalaStrand
            beadIndex={currentBead}
            material={material}
            theme={theme}
            showSumeru={showSumeru}
            pullRatio={pullRatio}
          />
        </div>
      </button>

      <p className="absolute bottom-4 text-[11px] tracking-wide text-center px-6 pointer-events-none" style={{ color: theme.palette.textMuted }}>
        Tap the bead, or pull down and release
      </p>
    </div>
  );
}