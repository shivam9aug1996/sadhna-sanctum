"use client";

import React, { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import type { DeityThemeConfig, MalaMaterial } from "@/lib/types";
import {
  primeAudio,
  retryBlockedSound,
  triggerBeadFeedback,
  triggerKnotHaptic,
  triggerRoundCompleteFeedback,
} from "@/lib/audio";
import { applyStrandY, settleStrand, snapStrandHome, watchStrandY } from "./animations";
import { MALA_BEAD_SLOT_PX, MALA_PASS_PX } from "./constants";
import { MalaStrand } from "./MalaStrand";

type Session = {
  pointerId: number;
  startY: number;
  maxPull: number;
  knocked: boolean;
  sounded: boolean;
};

export function MalaMode({
  onIncrement,
  onHoldingChange,
  soundEnabled,
  material,
  theme,
  currentBead,
  targetPerRound,
}: {
  onIncrement: (options?: { silentBead?: boolean }) => void;
  onHoldingChange?: (holding: boolean) => void;
  soundEnabled: boolean;
  material: MalaMaterial;
  theme: DeityThemeConfig;
  currentBead: number;
  targetPerRound: number;
}) {
  const strandRef = useRef<HTMLDivElement>(null);
  const padRef = useRef<HTMLButtonElement>(null);
  const busyRef = useRef(false);
  const sessionRef = useRef<Session | null>(null);
  const incrementRef = useRef(onIncrement);
  const holdingRef = useRef(onHoldingChange);
  const soundRef = useRef(soundEnabled);
  const beadRef = useRef(currentBead);
  const targetRef = useRef(targetPerRound);
  incrementRef.current = onIncrement;
  holdingRef.current = onHoldingChange;
  soundRef.current = soundEnabled;
  beadRef.current = currentBead;
  targetRef.current = targetPerRound;

  const [passed, setPassed] = useState(false);
  const [pullY, setPullY] = useState(0);
  const showSumeru = currentBead + 1 >= targetPerRound;

  const finishHold = () => {
    holdingRef.current?.(false);
    setPassed(false);
  };

  const soundForSession = (s: Session) => {
    if (s.sounded || s.maxPull < MALA_PASS_PX) return;
    s.sounded = true;
    const finishing = beadRef.current + 1 >= targetRef.current;
    if (finishing) triggerRoundCompleteFeedback(soundRef.current);
    else triggerBeadFeedback(soundRef.current);
  };

  const seatBead = async (fromY: number, silentBead: boolean) => {
    const el = strandRef.current;
    if (!el || busyRef.current) return;
    busyRef.current = true;
    try {
      const motion = settleStrand(el, fromY, MALA_BEAD_SLOT_PX);
      await watchStrandY(el, setPullY);
      await motion;
      flushSync(() => {
        setPullY(0);
        incrementRef.current(silentBead ? { silentBead: true } : undefined);
      });
      applyStrandY(el, 0);
    } finally {
      busyRef.current = false;
      finishHold();
    }
  };

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const s = sessionRef.current;
      if (!s || busyRef.current || e.pointerId !== s.pointerId) return;
      const down = Math.max(0, e.clientY - s.startY);
      s.maxPull = Math.max(s.maxPull, down);
      const y = Math.min(down, MALA_BEAD_SLOT_PX);
      const crossed = y >= MALA_PASS_PX;
      if (crossed && !s.knocked) {
        s.knocked = true;
        triggerKnotHaptic();
      }
      if (!crossed) s.knocked = false;
      setPassed(crossed);
      setPullY(y);
      if (strandRef.current) applyStrandY(strandRef.current, y);
    };

    const onEnd = async (e: PointerEvent) => {
      const s = sessionRef.current;
      if (!s || e.pointerId !== s.pointerId) return;
      sessionRef.current = null;

      const y = Math.min(s.maxPull, MALA_BEAD_SLOT_PX);
      if (busyRef.current) {
        finishHold();
        return;
      }

      if (s.maxPull >= MALA_PASS_PX) {
        soundForSession(s);
        await seatBead(y, true);
        return;
      }

      if (y > 2 && strandRef.current) {
        busyRef.current = true;
        try {
          const motion = snapStrandHome(strandRef.current, y);
          await watchStrandY(strandRef.current, setPullY);
          await motion;
          setPullY(0);
        } finally {
          busyRef.current = false;
          finishHold();
        }
        return;
      }

      if (strandRef.current) applyStrandY(strandRef.current, 0);
      setPullY(0);
      finishHold();
    };

    const onTouchStart = () => {
      primeAudio();
    };
    const onTouchEnd = () => {
      const s = sessionRef.current;
      if (s) soundForSession(s);
      else retryBlockedSound();
    };

    document.addEventListener("touchstart", onTouchStart, { capture: true, passive: true });
    document.addEventListener("touchend", onTouchEnd, { capture: true, passive: true });
    document.addEventListener("pointermove", onMove, { capture: true });
    document.addEventListener("pointerup", onEnd, { capture: true });
    document.addEventListener("pointercancel", onEnd, { capture: true });
    return () => {
      document.removeEventListener("touchstart", onTouchStart, true);
      document.removeEventListener("touchend", onTouchEnd, true);
      document.removeEventListener("pointermove", onMove, true);
      document.removeEventListener("pointerup", onEnd, true);
      document.removeEventListener("pointercancel", onEnd, true);
    };
  }, []);

  const onPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (busyRef.current) return;
    primeAudio();
    e.preventDefault();
    sessionRef.current = {
      pointerId: e.pointerId,
      startY: e.clientY,
      maxPull: 0,
      knocked: false,
      sounded: false,
    };
    setPassed(false);
    holdingRef.current?.(true);
    if (strandRef.current) applyStrandY(strandRef.current, 0);
    try {
      padRef.current?.setPointerCapture(e.pointerId);
    } catch {
      /* already captured */
    }
  };

  return (
    <div className="flex h-full min-h-0 w-full items-center justify-center px-6">
      <button
        ref={padRef}
        type="button"
        className="relative flex h-full max-h-[420px] w-full max-w-[260px] items-center justify-center border-0 bg-transparent p-0"
        style={{ touchAction: "none", WebkitTapHighlightColor: "transparent" }}
        aria-label={`Count japa. Draw the center bead down past the mark. Bead ${Math.min(currentBead + 1, targetPerRound)} of ${targetPerRound}.`}
        onPointerDown={onPointerDown}
      >
        <div
          className="pointer-events-none absolute left-1/2 h-[92px] w-[92px] -translate-x-1/2 -translate-y-1/2 rounded-full border transition-colors duration-150"
          style={{
            top: `calc(50% + ${MALA_BEAD_SLOT_PX / 2 + 8}px)`,
            borderColor: passed ? theme.palette.accentGold : "rgba(255,246,232,0.28)",
            boxShadow: passed ? `0 0 24px ${theme.palette.auraGlow}` : "none",
          }}
          aria-hidden
        />
        <div ref={strandRef} className="will-change-transform">
          <MalaStrand
            beadIndex={currentBead}
            material={material}
            accentGold={theme.palette.accentGold}
            pullY={pullY}
            showSumeru={showSumeru}
          />
        </div>
      </button>
    </div>
  );
}