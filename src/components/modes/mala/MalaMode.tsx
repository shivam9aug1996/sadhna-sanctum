"use client";

import React, { useEffect, useRef, useState } from "react";
import type { DeityThemeConfig, MalaMaterial } from "@/lib/types";
import { applyStrandY, slideStrandDown, snapStrandHome } from "./animations";
import { MALA_BEAD_SLOT_PX, MALA_PULL_COMMIT_PX } from "./constants";
import { MalaStrand } from "./MalaStrand";

const TAP_MAX_MOVE_PX = 12;

type Session = {
  pointerId: number;
  startY: number;
  maxPull: number;
};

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
  const sessionRef = useRef<Session | null>(null);
  const suppressClickRef = useRef(false);
  const incrementRef = useRef(onIncrement);
  incrementRef.current = onIncrement;

  const [pullRatio, setPullRatio] = useState(0);
  const showSumeru = currentBead + 1 >= targetPerRound;

  const countOne = async (fromY: number) => {
    const el = strandRef.current;
    if (!el || busyRef.current) return;
    busyRef.current = true;
    try {
      await slideStrandDown(el, fromY);
      incrementRef.current();
      applyStrandY(el, 0);
    } finally {
      setPullRatio(0);
      busyRef.current = false;
    }
  };

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const s = sessionRef.current;
      if (!s || busyRef.current || e.pointerId !== s.pointerId) return;
      const down = Math.max(0, e.clientY - s.startY);
      s.maxPull = Math.max(s.maxPull, down);
      const y = Math.min(down, MALA_BEAD_SLOT_PX);
      setPullRatio(y / MALA_BEAD_SLOT_PX);
      if (strandRef.current) applyStrandY(strandRef.current, y);
    };

    const onEnd = async (e: PointerEvent) => {
      const s = sessionRef.current;
      if (!s || e.pointerId !== s.pointerId) return;

      sessionRef.current = null;
      const maxPull = s.maxPull;
      const y = Math.min(maxPull, MALA_BEAD_SLOT_PX);

      if (busyRef.current) return;

      if (maxPull >= MALA_PULL_COMMIT_PX) {
        suppressClickRef.current = true;
        await countOne(y);
        return;
      }

      if (maxPull <= TAP_MAX_MOVE_PX) {
        suppressClickRef.current = true;
        await countOne(0);
        return;
      }

      suppressClickRef.current = true;
      if (y > 0 && strandRef.current) {
        busyRef.current = true;
        try {
          await snapStrandHome(strandRef.current, y);
        } finally {
          setPullRatio(0);
          busyRef.current = false;
        }
      } else {
        setPullRatio(0);
        if (strandRef.current) applyStrandY(strandRef.current, 0);
      }
    };

    document.addEventListener("pointermove", onMove, { capture: true });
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
    suppressClickRef.current = false;
    sessionRef.current = {
      pointerId: e.pointerId,
      startY: e.clientY,
      maxPull: 0,
    };
    setPullRatio(0);
    if (strandRef.current) applyStrandY(strandRef.current, 0);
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
    <div className="w-full h-full min-h-0 flex items-center justify-center px-6">
      <button
        type="button"
        className="relative flex items-center justify-center w-full max-w-[280px] aspect-[3/4] max-h-full rounded-[28px] border border-white/[0.06] bg-black/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] overflow-hidden"
        style={{ touchAction: "none", WebkitTapHighlightColor: "transparent" }}
        aria-label={`Count japa. Bead ${Math.min(currentBead + 1, targetPerRound)} of ${targetPerRound}.`}
        onPointerDown={onPointerDown}
        onClick={onClick}
      >
        {pullRatio > 0.05 && (
          <div
            className="absolute bottom-0 left-0 right-0 h-[3px] bg-white/10"
            aria-hidden
          >
            <div
              className="h-full transition-[width] duration-75 rounded-full"
              style={{
                width: `${Math.round(pullRatio * 100)}%`,
                backgroundColor:
                  pullRatio >= MALA_PULL_COMMIT_PX / MALA_BEAD_SLOT_PX
                    ? theme.palette.accentGold
                    : "rgba(255,255,255,0.35)",
              }}
            />
          </div>
        )}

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
    </div>
  );
}