"use client";

import React, { useEffect, useRef, useState } from "react";
import type { DeityThemeConfig } from "@/lib/types";

const PHASE_MS = 4000;
const SCALE = { inhale: 1.22, exhale: 0.84, rest: 1 } as const;
type Phase = "inhale" | "exhale";
type Run = "idle" | "running" | "paused";

function readScale(el: HTMLElement): number {
  const t = getComputedStyle(el).transform;
  if (!t || t === "none") return SCALE.rest;
  const match = t.match(/matrix\(([^)]+)\)/);
  if (!match) return SCALE.rest;
  const scale = Number(match[1].split(",")[0]);
  return Number.isFinite(scale) ? scale : SCALE.rest;
}

export function BreathMode({
  onIncrement,
  theme,
}: {
  onIncrement: () => void;
  theme: DeityThemeConfig;
}) {
  const [run, setRun] = useState<Run>("idle");
  const [phase, setPhase] = useState<Phase>("inhale");
  const [scale, setScale] = useState<number>(SCALE.rest);
  const [transitionMs, setTransitionMs] = useState(0);

  const lotusRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<number | null>(null);
  const endsAtRef = useRef(0);
  const remainRef = useRef(PHASE_MS);
  const phaseRef = useRef<Phase>("inhale");
  const onIncrementRef = useRef(onIncrement);
  onIncrementRef.current = onIncrement;

  const clearTimer = () => {
    if (timerRef.current != null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => clearTimer, []);

  const startPhase = (next: Phase, ms: number, from?: number) => {
    clearTimer();
    const duration = Math.max(16, ms);
    phaseRef.current = next;
    remainRef.current = duration;
    setPhase(next);
    setRun("running");
    if (from != null) {
      setTransitionMs(0);
      setScale(from);
    }
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        setTransitionMs(duration);
        setScale(SCALE[next]);
      });
    });
    endsAtRef.current = performance.now() + duration;
    timerRef.current = window.setTimeout(() => {
      if (next === "exhale") onIncrementRef.current();
      startPhase(next === "inhale" ? "exhale" : "inhale", PHASE_MS);
    }, duration);
  };

  const onTap = () => {
    if (run === "idle") {
      startPhase("inhale", PHASE_MS, SCALE.rest);
      return;
    }
    if (run === "running") {
      remainRef.current = Math.max(0, endsAtRef.current - performance.now());
      const frozen = lotusRef.current ? readScale(lotusRef.current) : scale;
      clearTimer();
      setTransitionMs(0);
      setScale(frozen);
      setRun("paused");
      return;
    }
    if (remainRef.current < 40) {
      if (phaseRef.current === "exhale") onIncrementRef.current();
      startPhase(phaseRef.current === "inhale" ? "exhale" : "inhale", PHASE_MS);
      return;
    }
    const from = lotusRef.current ? readScale(lotusRef.current) : undefined;
    startPhase(phaseRef.current, remainRef.current, from);
  };

  const title =
    run === "idle" ? "Tap to start" : run === "paused" ? "Paused" : phase === "inhale" ? "Inhale • श्वास लें" : "Exhale • श्वास छोड़ें";
  const hint = run === "paused" ? "Tap to continue" : run === "running" ? "Tap to pause" : "A tap starts the breath. Another tap pauses it.";

  return (
    <div className="flex h-full w-full items-center justify-center">
      <button
        type="button"
        onClick={onTap}
        className="flex flex-col items-center justify-center gap-8 border-0 bg-transparent px-6 text-center"
        aria-pressed={run === "running"}
        aria-label={title}
      >
        <div
          ref={lotusRef}
          className="flex h-44 w-44 items-center justify-center rounded-full border"
          style={{
            borderColor: theme.palette.accentGold,
            backgroundColor: theme.palette.auraGlow,
            transform: `scale(${scale})`,
            transitionProperty: "transform",
            transitionDuration: `${transitionMs}ms`,
            transitionTimingFunction: "ease-in-out",
          }}
        >
          <span className="text-5xl">🪷</span>
        </div>
        <div>
          <p className="text-lg font-semibold" style={{ color: theme.palette.accentGold }}>
            {title}
          </p>
          <p className="mt-1 text-xs" style={{ color: theme.palette.textMuted }}>
            {hint}
          </p>
        </div>
      </button>
    </div>
  );
}
