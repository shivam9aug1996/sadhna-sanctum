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

  const getPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const onDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const { x, y } = getPos(e);
    drawingRef.current = true;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.strokeStyle = theme.palette.accentGold;
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.shadowBlur = 10;
    ctx.shadowColor = theme.palette.accentGold;
  };

  const onMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const { x, y } = getPos(e);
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
    <div className="flex flex-col items-center justify-center w-full px-6 gap-4">
      <div
        className="relative w-full max-w-[340px] h-[240px] rounded-2xl border bg-black/40 overflow-hidden"
        style={{ borderColor: theme.palette.mandalaStroke }}
      >
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-15 text-3xl font-bold select-none">
          {mantraHi}
        </div>
        <canvas
          ref={canvasRef}
          width={340}
          height={240}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerLeave={onUp}
          className="relative z-10 w-full h-full touch-none cursor-crosshair"
        />
      </div>

      <button
        disabled={!hasInk}
        onClick={offerInk}
        className="px-6 py-2.5 rounded-full text-sm font-bold disabled:opacity-35 transition-opacity"
        style={{ backgroundColor: theme.palette.accentGold, color: "#140A04" }}
      >
        Offer Mantra (+1)
      </button>
    </div>
  );
}
