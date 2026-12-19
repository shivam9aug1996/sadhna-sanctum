"use client";

import React, { useEffect, useRef, useState } from "react";
import type { DeityThemeConfig, MalaMaterial } from "@/lib/types";
import { applyStrandY, slideStrandDown, snapStrandHome } from "./animations";
import {
  MALA_BEAD_SLOT_PX,
  MALA_PULL_COMMIT_PX,
  MALA_PULL_COMMIT_RATIO,
  MALA_PULL_RUBBER_BAND,
  MALA_TAP_MAX_MOVE_PX,
} from "./constants";
import { MalaStrand } from "./MalaStrand";

type Session = {
  pointerId: number;
  startY: number;
  maxPull: number;
  dragging: boolean;
};

function pullToVisualY(pullPx: number): number {
  if (pullPx <= MALA_BEAD_SLOT_PX) return pullPx;
  const extra = pullPx - MALA_BEAD_SLOT_PX;
  return MALA_BEAD_SLOT_PX + extra * MALA_PULL_RUBBER_BAND;
}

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
  const padRef = useRef<HTMLButtonElement>(null);
  const busyRef = useRef(false);
  const sessionRef = useRef<Session | null>(null);
  const suppressClickRef = useRef(false);
  const incrementRef = useRef(onIncrement);
  incrementRef.current = onIncrement;

  const [pullRatio, setPullRatio] = useState(0);
  const [readyToRelease, setReadyToRelease] = useState(false);
  const showSumeru = currentBead + 1 >= targetPerRound;

  const countOne = async (fromVisualY: number) => {
    const el = strandRef.current;
    if (!el || busyRef.current) return;
    busyRef.current = true;
    try {
      await slideStrandDown(el, fromVisualY);
      incrementRef.current();
      applyStrandY(el, 0);
    } finally {
      setPullRatio(0);
      setReadyToRelease(false);
      busyRef.current = false;
    }
  };

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const s = sessionRef.current;
      if (!s || busyRef.current || e.pointerId !== s.pointerId) return;

      const down = Math.max(0, e.clientY - s.startY);
      if (down > MALA_TAP_MAX_MOVE_PX) s.dragging = true;
      s.maxPull = Math.max(s.maxPull, down);

      const visualY = pullToVisualY(down);
      const ratio = Math.min(1.15, down / MALA_BEAD_SLOT_PX);
      setPullRatio(ratio);
      setReadyToRelease(down >= MALA_PULL_COMMIT_PX);
      if (strandRef.current) applyStrandY(strandRef.current, visualY);
    };

    const onEnd = async (e: PointerEvent) => {
      const s = sessionRef.current;
      if (!s || e.pointerId !== s.pointerId) return;

      sessionRef.current = null;
      const maxPull = s.maxPull;
      const visualY = pullToVisualY(Math.min(maxPull, MALA_BEAD_SLOT_PX * 1.35));

      setReadyToRelease(false);

      if (busyRef.current) return;

      if (maxPull >= MALA_PULL_COMMIT_PX) {
        suppressClickRef.current = true;
        await countOne(visualY);
        return;
      }

      if (!s.dragging && maxPull <= MALA_TAP_MAX_MOVE_PX) {
        suppressClickRef.current = true;
        await countOne(0);
        return;
      }

      suppressClickRef.current = true;
      if (visualY > 1 && strandRef.current) {
        busyRef.current = true;
        try {
          await snapStrandHome(strandRef.current, visualY);
        } finally {
          setPullRatio(0);
          busyRef.current = false;
        }
      } else {
        setPullRatio(0);
        if (strandRef.current) applyStrandY(strandRef.current, 0);
      }
    };

    document.addEventListener("pointermove", onMove, { capture: true, passive: false });
    document.addEventListener("pointerup", onEnd, { capture: true });
    document.addEventListener("pointercancel", onEnd, { capture: true });
    return () => {
      document.removeEventListener("pointermove", onMove, true);
      document.removeEventListener("pointerup", onEnd, true);
      document.removeEventListener("pointercancel", onEnd, true);
    };
  }, []);

  const onPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (busyRef.current) return;
    e.preventDefault();
    suppressClickRef.current = false;
    sessionRef.current = {
      pointerId: e.pointerId,
      startY: e.clientY,
      maxPull: 0,
      dragging: false,
    };
    setPullRatio(0);
    setReadyToRelease(false);
    if (strandRef.current) applyStrandY(strandRef.current, 0);

    try {
      padRef.current?.setPointerCapture(e.pointerId);
    } catch {
      /* noop */
    }
  };

  const onClick = () => {
    if (busyRef.current) return;
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return;
    }
    if (sessionRef.current) return;
    void countOne(0);
  };

  return (
    <div className="w-full h-full min-h-0 flex items-center justify-center px-4 py-2">
      <button
        ref={padRef}
        type="button"
        className="relative flex items-center justify-center w-full max-w-[280px] min-h-[min(58vh,360px)] max-h-full rounded-[28px] border border-white/[0.08] bg-black/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.07)]"
        style={{ touchAction: "none", WebkitTapHighlightColor: "transparent" }}
        aria-label={`Count japa. Bead ${Math.min(currentBead + 1, targetPerRound)} of ${targetPerRound}. Tap or pull down.`}
        onPointerDown={onPointerDown}
        onClick={onClick}
      >
        <div className="absolute top-3 left-1/2 -translate-x-1/2 text-[10px] font-medium tracking-wide text-white/40 pointer-events-none">
          {readyToRelease ? "Release to count" : "Pull bead down"}
        </div>

        <div
          className="absolute bottom-3 left-4 right-4 h-1 rounded-full bg-white/10 overflow-hidden pointer-events-none"
          aria-hidden
        >
          <div
            className="h-full rounded-full transition-[width,background-color] duration-75"
            style={{
              width: `${Math.round(Math.min(1, pullRatio) * 100)}%`,
              backgroundColor: readyToRelease ? theme.palette.accentGold : "rgba(255,255,255,0.35)",
            }}
          />
        </div>

        <div
          ref={strandRef}
          className="will-change-transform pt-6 pb-10"
          style={{ transform: "translate3d(0, 0, 0)" }}
        >
          <MalaStrand
            beadIndex={currentBead}
            material={material}
            theme={theme}
            showSumeru={showSumeru}
            pullRatio={Math.min(1, pullRatio)}
          />
        </div>
      </button>
    </div>
  );
}