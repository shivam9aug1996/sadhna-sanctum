"use client";

import React from "react";
import type { MalaMaterial } from "@/lib/types";

const STYLES: Record<
  MalaMaterial,
  { highlight: string; base: string; shadow: string; groove: string }
> = {
  rudraksha: {
    highlight: "#D38B5D",
    base: "#9A5634",
    shadow: "#3A190B",
    groove: "#230D04",
  },
  tulsi: {
    highlight: "#F3DEC0",
    base: "#C8A275",
    shadow: "#6E4E2E",
    groove: "#8B653D",
  },
  chandan: {
    highlight: "#F9E4B7",
    base: "#D9A760",
    shadow: "#7D5422",
    groove: "#9A6B2F",
  },
  raktachandan: {
    highlight: "#C94A4A",
    base: "#821D22",
    shadow: "#36070A",
    groove: "#4A0C10",
  },
  sphatik: {
    highlight: "#FFFFFF",
    base: "#CBD5E1",
    shadow: "#64748B",
    groove: "#94A3B8",
  },
  kamalgatta: {
    highlight: "#6B5B53",
    base: "#382D28",
    shadow: "#140F0D",
    groove: "#1F1815",
  },
};

export function BeadVisual({
  material,
  size,
  seedIndex,
  isSumeru = false,
  accentGold = "#F6B964",
}: {
  material: MalaMaterial;
  size: number;
  seedIndex: number;
  isSumeru?: boolean;
  accentGold?: string;
}) {
  const c = STYLES[material];
  const r = size / 2;
  const gradId = `g-${material}-${seedIndex}-${size}`;
  const rotation = ((seedIndex * 53) % 360) - 180;
  const squeeze = 0.9 + ((seedIndex * 17) % 15) / 100;

  return (
    <svg
      width={size}
      height={size + (isSumeru ? 22 : 0)}
      viewBox={`0 0 ${size} ${size + (isSumeru ? 22 : 0)}`}
      className="pointer-events-none select-none drop-shadow-[0_8px_16px_rgba(0,0,0,0.65)]"
    >
      <defs>
        <radialGradient id={gradId} cx="35%" cy="30%" r="65%">
          <stop offset="0%" stopColor={c.highlight} />
          <stop offset="55%" stopColor={c.base} />
          <stop offset="100%" stopColor={c.shadow} />
        </radialGradient>
      </defs>

      <g transform={`rotate(${rotation}, ${r}, ${r})`}>
        <ellipse cx={r} cy={r} rx={r * 0.96 * squeeze} ry={r * 0.91 / squeeze} fill={`url(#${gradId})`} />

        {material === "rudraksha" ? (
          <g>
            <path
              d={`M ${r * 0.25} ${r * 0.92} Q ${r} ${r * 1.06} ${r * 1.75} ${r * 0.92}`}
              stroke={c.groove}
              strokeWidth="2.4"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d={`M ${r * 0.95} ${r * 0.14} Q ${r * 1.08} ${r} ${r * 0.95} ${r * 1.86}`}
              stroke={c.groove}
              strokeWidth="2.2"
              strokeLinecap="round"
              fill="none"
            />
            <circle cx={r * 0.62} cy={r * 0.58} r="2.2" fill={c.groove} opacity="0.88" />
            <circle cx={r * 1.38} cy={r * 0.62} r="2.4" fill={c.groove} opacity="0.88" />
            <circle cx={r * 0.58} cy={r * 1.35} r="2.3" fill={c.groove} opacity="0.88" />
            <circle cx={r * 1.36} cy={r * 1.32} r="2.1" fill={c.groove} opacity="0.88" />
            <circle cx={r * 0.78} cy={r * 0.75} r="1.8" fill={c.highlight} opacity="0.45" />
            <circle cx={r * 1.24} cy={r * 1.18} r="1.8" fill={c.highlight} opacity="0.45" />
          </g>
        ) : (
          <path
            d={`M ${r * 0.45} ${r * 0.45} Q ${r * 0.9} ${r * 0.28} ${r * 1.45} ${r * 0.52}`}
            stroke={c.highlight}
            strokeWidth={material === "sphatik" ? "3" : "1.5"}
            strokeLinecap="round"
            opacity="0.5"
            fill="none"
          />
        )}
      </g>

      {isSumeru && (
        <g>
          <ellipse cx={r} cy={size - 2} rx="9" ry="4" fill={accentGold} />
          <path
            d={`M ${r - 6} ${size + 1} L ${r - 11} ${size + 20} L ${r + 11} ${size + 20} L ${r + 6} ${size + 1} Z`}
            fill="#C81E1E"
          />
        </g>
      )}
    </svg>
  );
}
