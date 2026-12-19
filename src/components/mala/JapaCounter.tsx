"use client";

import React from "react";
import type { DeityThemeConfig } from "@/lib/types";

export function JapaCounter({
  current,
  target,
  sessionMala,
  lifetimeBeads,
  theme,
}: {
  current: number;
  target: number;
  sessionMala: number;
  lifetimeBeads: number;
  theme: DeityThemeConfig;
}) {
  const progress = target > 0 ? Math.min(1, current / target) : 0;
  const r = 34;
  const circumference = 2 * Math.PI * r;

  return (
    <section className="relative z-10 flex items-center justify-center gap-5 px-4 py-1 shrink-0">
      <div className="relative w-[88px] h-[88px] shrink-0">
        <svg viewBox="0 0 88 88" className="w-full h-full -rotate-90" aria-hidden>
          <circle
            cx="44"
            cy="44"
            r={r}
            fill="none"
            stroke="rgba(255,255,255,0.07)"
            strokeWidth="5"
          />
          <circle
            cx="44"
            cy="44"
            r={r}
            fill="none"
            stroke={theme.palette.accentGold}
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - progress)}
            className="transition-[stroke-dashoffset] duration-300 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
          <span className="text-[26px] font-semibold tabular-nums" style={{ color: theme.palette.textPrimary }}>
            {current}
          </span>
          <span className="text-[11px] mt-0.5 text-white/45 tabular-nums">of {target}</span>
        </div>
      </div>

      <div className="min-w-0 text-left">
        <p className="text-[10px] font-semibold tracking-[0.18em] uppercase text-white/40">Mala round</p>
        <p className="text-lg font-semibold tabular-nums" style={{ color: theme.palette.accentGold }}>
          {sessionMala}
        </p>
        <p className="text-[11px] text-white/55 mt-1 truncate">
          Lifetime · {lifetimeBeads.toLocaleString("en-IN")}
        </p>
      </div>
    </section>
  );
}