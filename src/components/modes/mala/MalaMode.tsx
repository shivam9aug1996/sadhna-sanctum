"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import type { DeityThemeConfig, MalaMaterial } from "@/lib/types";
import { advanceStrandOneBead, setStrandTranslateY, snapStrandBack } from "./animations";
import { MALA_BEAD_SLOT_PX, MALA_PULL_COMMIT_RATIO } from "./constants";
import { classifyMalaRelease } from "./gesture";
import { MalaStrand } from "./MalaStrand";

type Phase = "idle" | "tracking" | "animating";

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
  const phaseRef = useRef<Phase>("idle");
  const pointerIdRef = useRef<number | null>(null);
  const startClientYRef = useRef(0);
  const strandYRef = useRef(0);
  const maxDownRef = useRef(0);
  const onIncrementRef = useRef(onIncrement);
  onIncrementRef.current = onIncrement;

  const [pullProgress, setPullProgress] = useState(0);
  const [pulse, setPulse] = useState(0);

  const highlightNextSumeru = currentBead + 1 >= targetPerRound;
  const displayBeadNumber = Math.min(currentBead + 1, targetPerRound);

  const resetStrandVisual = useCallback(() => {
    strandYRef.current = 0;
    maxDownRef.current = 0;
    setPullProgress(0);
    if (strandRef.current) setStrandTranslateY(strandRef.current, 0);
  }, []);

  useEffect(() => {
    if (phaseRef.current === "idle") resetStrandVisual();
  }, [currentBead, resetStrandVisual]);

  const runAdvance = useCallback(async (fromY: number) => {
    const el = strandRef.current;
    if (!el) return;
    phaseRef.current = "animating";
    try {
      await advanceStrandOneBead(el, fromY);
      onIncrementRef.current();
      setPulse((p) => p + 1);
    } finally {
      strandYRef.current = 0;
      maxDownRef.current = 0;
      setPullProgress(0);
      phaseRef.current = "idle";
    }
  }, []);

  const commitFromRelease = useCallback(async () => {
    if (phaseRef.current !== "tracking") return;
    phaseRef.current = "animating";

    const y = strandYRef.current;
    const decision = classifyMalaRelease(maxDownRef.current);
    const el = strandRef.current;

    if (decision === "cancel") {
      phaseRef.current = "animating";
      try {
        if (el) await snapStrandBack(el, y);
      } finally {
        resetStrandVisual();
        phaseRef.current = "idle";
      }
      return;
    }

    await runAdvance(y);
  }, [resetStrandVisual, runAdvance]);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (phaseRef.current !== "idle") return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    pointerIdRef.current = e.pointerId;
    startClientYRef.current = e.clientY;
    maxDownRef.current = 0;
    strandYRef.current = 0;
    setPullProgress(0);
    phaseRef.current = "tracking";
    if (strandRef.current) setStrandTranslateY(strandRef.current, 0);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (phaseRef.current !== "tracking" || pointerIdRef.current !== e.pointerId) return;
    e.preventDefault();
    const down = Math.max(0, e.clientY - startClientYRef.current);
    maxDownRef.current = Math.max(maxDownRef.current, down);
    const capped = Math.min(down, MALA_BEAD_SLOT_PX * 1.15);
    strandYRef.current = capped;
    setPullProgress(Math.min(1, capped / MALA_BEAD_SLOT_PX));
    if (strandRef.current) setStrandTranslateY(strandRef.current, capped);
  };

  const finishPointer = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current !== null && e.pointerId !== pointerIdRef.current) return;
    if (phaseRef.current !== "tracking") return;

    e.preventDefault();
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      /* noop */
    }
    pointerIdRef.current = null;
    void commitFromRelease();
  };

  const onFallbackTap = () => {
    if (phaseRef.current !== "idle") return;
    void runAdvance(0);
  };

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center gap-3 px-4">
      <div
        className="text-center"
        style={{ color: theme.palette.textMuted }}
        aria-live="polite"
        aria-atomic
      >
        <p className="text-[10px] font-bold tracking-[0.2em] uppercase" style={{ color: theme.palette.accentGold }}>
          Active bead {displayBeadNumber}
        </p>
      </div>

      <div
        className="relative flex-1 w-full max-w-[220px] flex items-center justify-center touch-none"
        style={{ touchAction: "none" }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={finishPointer}
        onPointerCancel={finishPointer}
        role="group"
        aria-label="Digital mala strand. Tap or pull the center bead downward to count one japa."
      >
        <div
          key={pulse}
          ref={strandRef}
          className="will-change-transform"
          style={{ transform: "translate3d(0, 0, 0)" }}
        >
          <MalaStrand
            baseBeadIndex={currentBead}
            material={material}
            theme={theme}
            highlightNextSumeru={highlightNextSumeru}
            pullProgress={pullProgress}
          />
        </div>

        {pullProgress > 0 && (
          <div
            className="absolute bottom-2 left-1/2 -translate-x-1/2 h-1 w-28 rounded-full bg-white/10 overflow-hidden"
            aria-hidden
          >
            <div
              className="h-full rounded-full transition-[width] duration-75"
              style={{
                width: `${Math.round(pullProgress * 100)}%`,
                backgroundColor:
                  pullProgress >= MALA_PULL_COMMIT_RATIO ? theme.palette.accentGold : "rgba(255,255,255,0.35)",
              }}
            />
          </div>
        )}
      </div>

      <MalaMotionHint theme={theme} pullProgress={pullProgress} />

      <button
        type="button"
        onClick={onFallbackTap}
        className="shrink-0 px-5 py-2.5 rounded-full text-xs font-bold border transition-opacity"
        style={{
          borderColor: theme.palette.accentGold,
          color: theme.palette.accentGold,
          backgroundColor: "rgba(0,0,0,0.35)",
        }}
      >
        Count one japa
      </button>
    </div>
  );
}

function MalaMotionHint({
  theme,
  pullProgress,
}: {
  theme: DeityThemeConfig;
  pullProgress: number;
}) {
  const hint =
    pullProgress >= MALA_PULL_COMMIT_RATIO
      ? "Release — Sumeru threshold reached"
      : "Tap center bead, or pull down one full bead and release";

  return (
    <p className="text-[11px] text-center px-2 leading-snug min-h-[2rem]" style={{ color: theme.palette.textMuted }}>
      {hint}
    </p>
  );
}