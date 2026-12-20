"use client";

import React, { useRef, useState } from "react";
import type { DeityThemeConfig } from "@/lib/types";

export function WriteMode({
  onIncrement,
  theme,
  mantraHi,
}: {
  onIncrement: () => void;
  theme: DeityThemeConfig;
  mantraHi: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const [hasInk, setHasInk] = useState(false);

  const canvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = e.currentTarget;
    const rect = canvas.getBoundingClientRect();
    const scale = rect.width > 0 ? canvas.width / rect.width : 1;
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
      scale,
    };
  };

  const onDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const { x, y, scale } = canvasPoint(e);
    drawingRef.current = true;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.strokeStyle = theme.palette.accentGold;
    ctx.lineWidth = 4 * scale;
    ctx.lineCap = "round";
    ctx.shadowBlur = 10 * scale;
    ctx.shadowColor = theme.palette.accentGold;
  };

  const onMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const { x, y } = canvasPoint(e);
    ctx.lineTo(x, y);
    ctx.stroke();
    setHasInk(true);
  };

  const onUp = () => {
    drawingRef.current = false;
  };

  const offerInk = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (canvas && ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasInk(false);
    onIncrement();
  };

  return (
    <div className="flex h-full min-h-0 w-full flex-col items-center px-6 py-2">
      <div
        className="relative min-h-[200px] w-full max-w-[340px] flex-1 overflow-hidden rounded-2xl border bg-black/40"
        style={{ borderColor: theme.palette.mandalaStroke }}
      >
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-15 text-3xl font-bold select-none">
          {mantraHi}
        </div>
        <canvas
          ref={canvasRef}
          width={680}
          height={960}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerLeave={onUp}
          className="relative z-10 h-full w-full touch-none cursor-crosshair"
        />
      </div>

      <button
        disabled={!hasInk}
        onClick={offerInk}
        className="mt-4 shrink-0 rounded-full px-6 py-2.5 text-sm font-bold transition-opacity disabled:opacity-35"
        style={{ backgroundColor: theme.palette.accentGold, color: "#140A04" }}
      >
        Offer Mantra (+1)
      </button>
    </div>
  );
}
