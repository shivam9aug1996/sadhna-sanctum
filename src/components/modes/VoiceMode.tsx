"use client";

import React, { useEffect, useRef, useState } from "react";
import { Mic, MicOff } from "lucide-react";
import type { DeityThemeConfig } from "@/lib/types";

export function VoiceMode({
  onIncrement,
  theme,
}: {
  onIncrement: () => void;
  theme: DeityThemeConfig;
}) {
  const [listening, setListening] = useState(false);
  const [volume, setVolume] = useState(0);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const speakingRef = useRef(false);

  const stopMic = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setListening(false);
    setVolume(0);
  };

  const toggleMic = async () => {
    if (listening) {
      stopMic();
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const ctx = new AudioContext();
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      src.connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);
      setListening(true);

      let silenceFrames = 0;
      const loop = () => {
        analyser.getByteFrequencyData(data);
        const avg = data.reduce((a, b) => a + b, 0) / data.length;
        setVolume(Math.min(1, avg / 80));

        if (avg > 28) {
          speakingRef.current = true;
          silenceFrames = 0;
        } else if (speakingRef.current) {
          silenceFrames++;
          if (silenceFrames > 14) {
            speakingRef.current = false;
            onIncrement();
          }
        }
        rafRef.current = requestAnimationFrame(loop);
      };
      loop();
    } catch {
      alert("Microphone access denied. You can use the Simulate Chant button below.");
    }
  };

  useEffect(() => () => stopMic(), []);

  return (
    <div className="flex flex-col items-center justify-center gap-6 px-6 text-center">
      <div
        className="w-40 h-40 rounded-full flex items-center justify-center border transition-transform duration-100"
        style={{
          borderColor: theme.palette.accentGold,
          backgroundColor: theme.palette.auraGlow,
          transform: `scale(${1 + volume * 0.45})`,
        }}
      >
        <button
          onClick={toggleMic}
          className="w-24 h-24 rounded-full flex items-center justify-center bg-black/50 border"
          style={{ borderColor: theme.palette.accentGold, color: theme.palette.accentGold }}
        >
          {listening ? <MicOff size={34} /> : <Mic size={34} />}
        </button>
      </div>

      <div>
        <p className="text-sm font-semibold" style={{ color: theme.palette.textPrimary }}>
          {listening ? "Listening to your chant..." : "Vachika Hands-Free Voice Jap"}
        </p>
        <p className="text-xs mt-1 max-w-[260px]" style={{ color: theme.palette.textMuted }}>
          Offline cadence detection advances a bead after each mantra pause. Zero audio is stored.
        </p>
      </div>

      <button
        onClick={onIncrement}
        className="px-5 py-2.5 rounded-full text-xs font-semibold border border-white/15 bg-white/5 hover:bg-white/10"
        style={{ color: theme.palette.accentGold }}
      >
        Simulate Chant (+1)
      </button>
    </div>
  );
}
