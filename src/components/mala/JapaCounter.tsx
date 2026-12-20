"use client";

import React from "react";
import type { DeityThemeConfig } from "@/lib/types";

export function JapaCounter({
  current,
  target,
  sessionMala,
  lifetimeBeads,
  theme,
  quiet = false,
}: {
  current: number;
  target: number;
  sessionMala: number;
  lifetimeBeads: number;
  theme: DeityThemeConfig;
  /** During a round, lifetime stays in the record. */
  quiet?: boolean;
}) {
  return (
    <section className="relative z-10 flex min-w-0 items-baseline justify-center gap-2 px-4 pb-1 pt-0.5 text-[13px]">
      <span className="tabular-nums text-lg font-medium" style={{ color: theme.palette.textPrimary }}>
        {current}
      </span>
      <span className="text-white/40">/ {target}</span>
      <span className="text-white/25">·</span>
      <span style={{ color: theme.palette.accentGold }}>round {sessionMala}</span>
      {!quiet && (
        <>
          <span className="text-white/25">·</span>
          <span className="truncate text-white/45">{lifetimeBeads.toLocaleString("en-IN")} lifetime</span>
        </>
      )}
    </section>
  );
}