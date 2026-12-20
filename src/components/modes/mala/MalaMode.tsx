"use client";

import React, { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import type { DeityThemeConfig, MalaMaterial } from "@/lib/types";
import { triggerKnotHaptic } from "@/lib/haptics";
import { applyStrandY, settleStrand, snapStrandHome, watchStrandY } from "./animations";
import { MALA_BEAD_SLOT_PX, MALA_PASS_PX } from "./constants";
import { MalaStrand } from "./MalaStrand";

type Session = {
  pointerId: number;
  startY: number;
  maxPull: number;
  knocked: boolean;
};

export function MalaMode({
  onIncrement,
  onHoldingChange,
  material,
  theme,
  currentBead,
  targetPerRound,
}: {
  onIncrement: () => void;
  onHoldingChange?: (holding: boolean) => void;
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
  incrementRef.current = onIncrement;
  holdingRef.current = onHoldingChange;

  const [glow, setGlow] = useState(false);
  const [pullY, setPullY] = useState(0);
  const glowRef = useRef(false);
  const glowTimer = useRef<number | null>(null);
  const showSumeru = currentBead + 1 >= targetPerRound;

  const clearGlowTimer = () => {
    if (glowTimer.current != null) {
      window.clearTimeout(glowTimer.current);
      glowTimer.current = null;
    }
  };

  const setRing = (on: boolean) => {
    glowRef.current = on;
    setGlow(on);
  };

  /** Keep the ring lit, then let it fade. A new pull cancels this. */
  const fadeRing = () => {
    clearGlowTimer();
    if (!glowRef.current) return;
    glowTimer.current = window.setTimeout(() => {
      glowTimer.current = null;
      setRing(false);
    }, 280);
  };

  const finishHold = (counted = false) => {
    holdingRef.current?.(false);
    if (counted) setRing(true);
    fadeRing();
  };

  const seatBead = async (fromY: number) => {
    const el = strandRef.current;
    if (!el || busyRef.current) return;
    busyRef.current = true;
    try {
      const motion = settleStrand(el, fromY, MALA_BEAD_SLOT_PX);
      await watchStrandY(el, setPullY);
      await motion;
      flushSync(() => {
        setPullY(0);
        incrementRef.current();
      });
      applyStrandY(el, 0);
    } finally {
      busyRef.current = false;
      finishHold(true);
    }
  };

  useEffect(() => {
    const wakeStrand = () => {
      if (document.visibilityState !== "visible") return;
      const el = strandRef.current;
      if (!el) return;
      const current = el.style.transform;
      el.style.transform = current || "translate3d(0, 0px, 0)";
      void el.getBoundingClientRect();
      for (const node of el.querySelectorAll("svg")) void node.getBoundingClientRect();
      window.requestAnimationFrame(() => {
        if (strandRef.current) strandRef.current.style.transform = current || "translate3d(0, 0px, 0)";
      });
    };
    document.addEventListener("visibilitychange", wakeStrand);
    return () => document.removeEventListener("visibilitychange", wakeStrand);
  }, []);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const s = sessionRef.current;
      if (!s || busyRef.current || e.pointerId !== s.pointerId) return;
      if (e.cancelable) e.preventDefault();
      const down = Math.max(0, e.clientY - s.startY);
      s.maxPull = Math.max(s.maxPull, down);
      const y = Math.min(down, MALA_BEAD_SLOT_PX);
      const crossed = y >= MALA_PASS_PX;
      if (crossed && !s.knocked) {
        s.knocked = true;
        triggerKnotHaptic();
      }
      if (!crossed) s.knocked = false;
      if (crossed) {
        clearGlowTimer();
        setRing(true);
      }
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
        await seatBead(y);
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

    const blockSelect = (e: Event) => {
      if (sessionRef.current) e.preventDefault();
    };

    document.addEventListener("pointermove", onMove, { capture: true });
    document.addEventListener("pointerup", onEnd, { capture: true });
    document.addEventListener("pointercancel", onEnd, { capture: true });
    document.addEventListener("selectstart", blockSelect);
    document.addEventListener("contextmenu", blockSelect);
    return () => {
      clearGlowTimer();
      document.removeEventListener("pointermove", onMove, true);
      document.removeEventListener("pointerup", onEnd, true);
      document.removeEventListener("pointercancel", onEnd, true);
      document.removeEventListener("selectstart", blockSelect);
      document.removeEventListener("contextmenu", blockSelect);
    };
  }, []);

  const onPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (busyRef.current) return;
    e.preventDefault();
    sessionRef.current = {
      pointerId: e.pointerId,
      startY: e.clientY,
      maxPull: 0,
      knocked: false,
    };
    clearGlowTimer();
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
        className="relative flex h-full max-h-[420px] w-full max-w-[260px] select-none items-center justify-center border-0 bg-transparent p-0"
        style={{ touchAction: "none", WebkitTapHighlightColor: "transparent", WebkitTouchCallout: "none", WebkitUserSelect: "none" }}
        onContextMenu={(e) => e.preventDefault()}
        aria-label={`Count japa. Draw the center bead down past the mark. Bead ${Math.min(currentBead + 1, targetPerRound)} of ${targetPerRound}.`}
        onPointerDown={onPointerDown}
      >
        <div
          className="pointer-events-none absolute left-1/2 h-[92px] w-[92px] -translate-x-1/2 -translate-y-1/2 rounded-full border transition-[border-color,box-shadow] duration-300 ease-out"
          style={{
            top: `calc(50% + ${MALA_BEAD_SLOT_PX / 2 + 8}px)`,
            borderColor: glow ? theme.palette.accentGold : "rgba(255,246,232,0.28)",
            boxShadow: glow ? `0 0 24px ${theme.palette.auraGlow}` : "0 0 0px transparent",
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