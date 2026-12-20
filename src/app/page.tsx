"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Edit3, X } from "lucide-react";
import { DEITY_LIST, DEITY_THEMES, MALA_MATERIALS } from "@/lib/deities.config";
import type { DailyRecord, DeityThemeConfig, MalaMaterial, PracticeModeId } from "@/lib/types";
import { triggerBeadHaptic, triggerRoundHaptic } from "@/lib/haptics";
import { SACRED_CHIPS, chantForHi, suggestMantras, transliteratePhonetic } from "@/lib/transliterate";
import { SanctumBackground } from "@/components/SanctumBackground";
import { JapaCounter } from "@/components/mala/JapaCounter";
import { MalaMode } from "@/components/modes/MalaMode";
import { VoiceMode } from "@/components/modes/VoiceMode";
import { BreathMode } from "@/components/modes/BreathMode";
import { WriteMode } from "@/components/modes/WriteMode";

const STORAGE_KEY = "sadhana_sanctum_nextjs_v1";
const WAKE_AFTER_MS = 2000;
const WAKE_LINE_MS = 800;

interface SavedData {
  lifetimeBeads: number;
  lifetimeMalas: number;
  historyByDate: Record<string, DailyRecord>;
}

const getTodayKey = () => new Date().toISOString().slice(0, 10);

export default function SanctuaryPage() {
  const [deityId, setDeityId] = useState("shiv");
  const [material, setMaterial] = useState<MalaMaterial>("rudraksha");
  const [mode, setMode] = useState<PracticeModeId>("tap-bead");
  const [mantraHi, setMantraHi] = useState("ॐ नमः शिवाय");
  const [mantraEn, setMantraEn] = useState("Om Namah Shivaya");
  const [targetPerRound, setTargetPerRound] = useState(108);
  const [currentBead, setCurrentBead] = useState(0);
  const [sessionMalas, setSessionMalas] = useState(0);
  const [roundDone, setRoundDone] = useState(false);
  const [malaHolding, setMalaHolding] = useState(false);
  const [wakeLine, setWakeLine] = useState(false);
  const [dockRevealed, setDockRevealed] = useState(false);
  const hiddenAtRef = useRef<number | null>(null);

  const [sankalpaOpen, setSankalpaOpen] = useState(false);
  const [recordOpen, setRecordOpen] = useState(false);

  const [lifetimeBeads, setLifetimeBeads] = useState(0);
  const [lifetimeMalas, setLifetimeMalas] = useState(0);
  const [historyByDate, setHistoryByDate] = useState<Record<string, DailyRecord>>({});

  // Sankalpa form state
  const [enDraft, setEnDraft] = useState(mantraEn);
  const [hiDraft, setHiDraft] = useState(mantraHi);
  const mantraSuggestions = useMemo(
    () => (sankalpaOpen ? suggestMantras(enDraft, deityId) : []),
    [sankalpaOpen, enDraft, deityId],
  );

  const theme: DeityThemeConfig = DEITY_THEMES[deityId] || DEITY_THEMES.shiv;

  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        hiddenAtRef.current = Date.now();
        return;
      }
      const hiddenAt = hiddenAtRef.current;
      hiddenAtRef.current = null;
      if (hiddenAt == null || Date.now() - hiddenAt < WAKE_AFTER_MS) return;
      setWakeLine(true);
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  useEffect(() => {
    if (!wakeLine) return;
    const id = window.setTimeout(() => setWakeLine(false), WAKE_LINE_MS);
    return () => window.clearTimeout(id);
  }, [wakeLine]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as SavedData;
        setLifetimeBeads(parsed.lifetimeBeads || 0);
        setLifetimeMalas(parsed.lifetimeMalas || 0);
        setHistoryByDate(parsed.historyByDate || {});
      }
    } catch {}
  }, []);

  useEffect(() => {
    try {
      const payload: SavedData = { lifetimeBeads, lifetimeMalas, historyByDate };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {}
  }, [lifetimeBeads, lifetimeMalas, historyByDate]);

  const handleIncrement = useCallback(() => {
    const today = getTodayKey();
    const key = mantraHi || mantraEn;
    const willComplete = currentBead + 1 >= targetPerRound;

    setLifetimeBeads((prev) => prev + 1);
    setHistoryByDate((prev) => {
      const existing = prev[today] || { date: today, totalBeads: 0, completedMalas: 0, byMantra: {} };
      return {
        ...prev,
        [today]: {
          ...existing,
          totalBeads: existing.totalBeads + 1,
          completedMalas: existing.completedMalas + (willComplete ? 1 : 0),
          byMantra: { ...existing.byMantra, [key]: (existing.byMantra[key] || 0) + 1 },
        },
      };
    });

    if (willComplete) {
      setCurrentBead(0);
      setSessionMalas((m) => m + 1);
      setLifetimeMalas((m) => m + 1);
      setRoundDone(true);
      setDockRevealed(false);
      triggerRoundHaptic();
    } else {
      setCurrentBead((b) => b + 1);
      triggerBeadHaptic();
    }
  }, [currentBead, mantraEn, mantraHi, targetPerRound]);

  const selectDeity = (id: string) => {
    const d = DEITY_THEMES[id];
    setDeityId(d.id);
    setMaterial(d.defaultMaterial);
    setMantraHi(d.defaultMantraHi);
    setMantraEn(d.defaultMantraEn);
    setTargetPerRound(d.defaultTarget);
    setCurrentBead(0);
    setRoundDone(false);
    setDockRevealed(false);
  };

  const inPractice = currentBead > 0 || roundDone;
  const quiet = inPractice && !dockRevealed;

  const todayStats = historyByDate[getTodayKey()];
  const mantraTotals: Record<string, number> = {};
  Object.values(historyByDate).forEach((day) => {
    Object.entries(day.byMantra).forEach(([m, count]) => {
      mantraTotals[m] = (mantraTotals[m] || 0) + count;
    });
  });

  return (
    <main
      className="relative grid h-full w-full min-w-0 max-w-full grid-cols-[minmax(0,1fr)] grid-rows-[auto_auto_minmax(0,1fr)_auto] overflow-hidden transition-colors duration-700"
      style={{
        background: `linear-gradient(180deg, ${theme.palette.bgTop} 0%, ${theme.palette.bgBottom} 100%)`,
      }}
    >
      {wakeLine && (
        <div className="pointer-events-none absolute inset-x-0 top-0 z-40 h-0.5" aria-hidden>
          <div className="wake-line h-full w-full" style={{ backgroundColor: theme.palette.accentGold }} />
        </div>
      )}

      {/* Top Header */}
      <header
        className={`relative z-20 flex min-w-0 items-center gap-2 px-4 pt-3 pb-1 ${quiet ? "justify-center" : "justify-between"}`}
      >
        {!quiet && (
          <button
            type="button"
            onClick={() => setRecordOpen(true)}
            className="w-10 h-10 rounded-full border bg-black/35 flex items-center justify-center text-lg"
            style={{ borderColor: theme.palette.mandalaStroke }}
            title="Sadhana Record"
          >
            🪷
          </button>
        )}

        <button
          type="button"
          onClick={() => {
            setEnDraft(mantraEn);
            setHiDraft(mantraHi);
            setSankalpaOpen(true);
          }}
          aria-label="Edit sankalpa"
          className={`flex min-w-0 flex-col items-center bg-black/40 ${quiet ? "max-w-full rounded-full px-5 py-1.5" : "flex-1 rounded-full border px-4 py-2"}`}
          style={{ borderColor: theme.palette.mandalaStroke, borderWidth: quiet ? 0 : 1 }}
        >
          <span
            className={`max-w-full truncate font-bold ${quiet ? "text-lg" : "text-base"}`}
            style={{ color: theme.palette.textPrimary }}
          >
            {mantraHi}
          </span>
          {!quiet && (
            <span className="text-[11px] flex items-center gap-1 truncate" style={{ color: theme.palette.textMuted }}>
              {mantraEn} <Edit3 size={10} />
            </span>
          )}
        </button>

        {!quiet && <div className="w-10 shrink-0" aria-hidden />}
      </header>

      <JapaCounter
        current={currentBead}
        target={targetPerRound}
        sessionMala={sessionMalas + 1}
        lifetimeBeads={lifetimeBeads}
        theme={theme}
        quiet={quiet}
      />

      {/* Practice stage — clipped so beads never sit on the dock */}
      <section className="relative z-10 flex min-h-0 min-w-0 items-center justify-center overflow-hidden">
        <SanctumBackground theme={theme} currentBead={currentBead} targetPerRound={targetPerRound} />
        {mode === "tap-bead" && (
          <MalaMode
            onIncrement={handleIncrement}
            onHoldingChange={setMalaHolding}
            material={material}
            theme={theme}
            currentBead={currentBead}
            targetPerRound={targetPerRound}
          />
        )}
        {mode === "vachika-voice" && <VoiceMode onIncrement={handleIncrement} theme={theme} />}
        {mode === "prana-breath" && <BreathMode onIncrement={handleIncrement} theme={theme} />}
        {mode === "likhita-ink" && (
          <WriteMode onIncrement={handleIncrement} theme={theme} mantraHi={mantraHi} />
        )}
      </section>

      <footer
        className={`relative z-20 min-w-0 px-3 pb-[max(6px,env(safe-area-inset-bottom))] ${quiet ? "bg-transparent pt-0" : "border-t border-white/[0.08] bg-[#080504]/95 pt-2.5 shadow-[0_-12px_40px_rgba(0,0,0,0.45)] backdrop-blur-xl"}`}
        style={{
          pointerEvents: mode === "tap-bead" && malaHolding ? "none" : "auto",
        }}
      >
        {inPractice && (
          <button
            type="button"
            aria-label={quiet ? "Show methods" : "Hide methods"}
            aria-expanded={!quiet}
            onClick={() => setDockRevealed((open) => !open)}
            className="mx-auto flex h-8 w-full items-center justify-center"
          >
            <span className="h-[3px] w-10 rounded-full" style={{ backgroundColor: theme.palette.accentGold }} />
          </button>
        )}
        <div className={`dock-panel ${quiet ? "" : "open"}`}>
          <div className="dock-panel-inner" inert={quiet}>
        <div
          className="mb-2.5 flex min-w-0 items-center gap-1 rounded-2xl border p-1"
          style={{ borderColor: theme.palette.mandalaStroke, backgroundColor: "rgba(0,0,0,0.35)" }}
          role="tablist"
          aria-label="Practice mode"
        >
          {[
            { id: "tap-bead" as const, short: "Mala", label: "माला" },
            { id: "vachika-voice" as const, short: "Voice", label: "वाचिक" },
            { id: "prana-breath" as const, short: "Breath", label: "प्राण" },
            { id: "likhita-ink" as const, short: "Write", label: "लिखित" },
          ].map((m) => {
            const active = mode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setMode(m.id)}
                className="flex-1 min-h-[44px] rounded-xl px-1 py-2 text-center transition-colors"
                style={{
                  backgroundColor: active ? theme.palette.auraGlow : "transparent",
                  color: active ? theme.palette.accentGold : theme.palette.textMuted,
                }}
              >
                <span className="block text-[11px] font-bold leading-tight">{m.label}</span>
                <span className="block text-[10px] opacity-80 mt-0.5">{m.short}</span>
              </button>
            );
          })}
        </div>

        <div className="flex min-w-0 gap-2 overflow-x-auto px-0.5 pb-0.5 no-scrollbar" role="list" aria-label="Ishta Devata">
          {DEITY_LIST.map((item) => {
            const active = item.id === deityId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectDeity(item.id)}
                className="shrink-0 min-h-[40px] px-4 py-2 rounded-full border text-xs font-semibold transition-colors"
                style={{
                  borderColor: active ? theme.palette.accentGold : "rgba(255,255,255,0.1)",
                  backgroundColor: active ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.25)",
                  color: active ? theme.palette.accentGold : theme.palette.textMuted,
                }}
              >
                {item.nameHi} · {item.name}
              </button>
            );
          })}
        </div>
          </div>
        </div>
      </footer>

      {/* Sankalpa Modal */}
      {sankalpaOpen && (
        <div className="absolute inset-0 z-30 bg-black/80 flex items-end">
          <div className="flex max-h-[92%] w-full flex-col gap-3 overflow-y-auto rounded-t-3xl border-t border-white/15 bg-[#140C09] p-5 pb-[max(20px,env(safe-area-inset-bottom))]">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-bold" style={{ color: theme.palette.accentGold }}>
                Sankalpa & Mantra
              </h2>
              <button onClick={() => setSankalpaOpen(false)} className="text-white/70" type="button">
                <X size={20} />
              </button>
            </div>

            <label className="text-[11px] text-white/60" htmlFor="sankalpa-en">
              English (a misspelled jaap line is recognized)
            </label>
            <input
              id="sankalpa-en"
              value={enDraft}
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              placeholder="om namah shivay"
              onChange={(e) => {
                setEnDraft(e.target.value);
                setHiDraft(transliteratePhonetic(e.target.value));
              }}
              className="w-full rounded-xl bg-white/10 px-3.5 py-2.5 text-sm outline-none placeholder:text-white/30"
            />

            {mantraSuggestions.length > 0 && (
              <div className="flex flex-col gap-1.5" aria-label={enDraft.trim() ? "Closest jaap" : "For this devata"}>
                <p className="text-[11px] text-white/45">{enDraft.trim() ? "Closest jaap" : "For this devata"}</p>
                {mantraSuggestions.map((suggestion) => {
                  const selected = hiDraft.trim() === suggestion.hi;
                  return (
                    <button
                      key={suggestion.hi}
                      type="button"
                      onClick={() => {
                        setEnDraft(suggestion.en);
                        setHiDraft(suggestion.hi);
                      }}
                      className="rounded-xl border bg-white/5 px-3 py-2 text-left"
                      style={{
                        borderColor: selected ? theme.palette.accentGold : "rgba(255,255,255,0.1)",
                      }}
                    >
                      <span className="block text-sm font-semibold leading-snug">{suggestion.hi}</span>
                      <span className="block truncate text-[11px] text-white/55">{suggestion.en}</span>
                    </button>
                  );
                })}
              </div>
            )}

            <label className="text-[11px] text-white/60" htmlFor="sankalpa-hi">
              Devanagari
            </label>
            <input
              id="sankalpa-hi"
              value={hiDraft}
              spellCheck={false}
              onChange={(e) => setHiDraft(e.target.value)}
              className="w-full rounded-xl bg-white/10 px-3.5 py-2.5 text-base font-bold outline-none"
            />

            <div className="flex overflow-x-auto no-scrollbar gap-1.5">
              {SACRED_CHIPS.map((chip) => (
                <button
                  key={chip}
                  onClick={() => setHiDraft((prev) => `${prev} ${chip}`.trim())}
                  className="shrink-0 px-3 py-1 rounded-full border border-white/15 text-xs bg-white/5"
                >
                  {chip}
                </button>
              ))}
            </div>

            <div className="flex overflow-x-auto no-scrollbar gap-1.5 mt-1">
              {MALA_MATERIALS.map((mat) => (
                <button
                  key={mat.id}
                  onClick={() => setMaterial(mat.id)}
                  className="shrink-0 px-3 py-1.5 rounded-full border text-xs"
                  style={{
                    borderColor: material === mat.id ? theme.palette.accentGold : "rgba(255,255,255,0.15)",
                    color: material === mat.id ? theme.palette.accentGold : "#FFF6E8",
                  }}
                >
                  {mat.labelHi}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                const hi = hiDraft.trim();
                const en = enDraft.trim();
                const known = chantForHi(hi);
                setMantraHi(known?.hi || hi || en);
                setMantraEn(known?.en || en || hi);
                setSankalpaOpen(false);
              }}
              className="w-full py-3 rounded-xl font-bold text-sm mt-2"
              style={{ backgroundColor: theme.palette.accentGold, color: "#140A04" }}
            >
              Apply Sankalpa
            </button>
          </div>
        </div>
      )}

      {/* Sadhana Record Modal */}
      {recordOpen && (
        <div className="absolute inset-0 z-30 bg-black/80 flex items-end">
          <div className="w-full bg-[#140C09] rounded-t-3xl border-t border-white/15 p-5 flex flex-col gap-4">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-bold" style={{ color: theme.palette.accentGold }}>
                Sadhana Record
              </h2>
              <button onClick={() => setRecordOpen(false)} className="text-white/70">
                <X size={20} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-white/5 p-3.5 text-center">
                <p className="text-2xl font-bold" style={{ color: theme.palette.accentGold }}>
                  {lifetimeBeads.toLocaleString("en-IN")}
                </p>
                <p className="text-[11px] text-white/60 mt-1">Akhand Lifetime Jap</p>
              </div>
              <div className="rounded-2xl bg-white/5 p-3.5 text-center">
                <p className="text-2xl font-bold text-white">
                  {todayStats ? todayStats.totalBeads : 0}
                </p>
                <p className="text-[11px] text-white/60 mt-1">Today&apos;s Beads</p>
              </div>
            </div>

            <div className="rounded-xl bg-white/5 p-3 flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold">Cloud Sync (Optional)</p>
                <p className="text-[11px] text-white/55">Connect Google One-Tap to backup across devices.</p>
              </div>
              <span
                className="shrink-0 px-3 py-1.5 rounded-lg border text-[11px] font-bold"
                style={{ borderColor: theme.palette.accentGold, color: theme.palette.accentGold }}
              >
                Google Sync
              </span>
            </div>

            <div className="max-h-40 overflow-y-auto flex flex-col gap-2">
              {Object.entries(mantraTotals).length === 0 ? (
                <p className="text-xs text-white/45">Begin your first mala to record your sadhana.</p>
              ) : (
                Object.entries(mantraTotals).map(([m, total]) => (
                  <div key={m} className="flex justify-between text-sm border-b border-white/10 pb-2">
                    <span className="font-semibold">{m}</span>
                    <span className="font-bold" style={{ color: theme.palette.accentGold }}>
                      {total.toLocaleString("en-IN")}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Round Complete Overlay */}
      {roundDone && (
        <div className="absolute inset-0 z-40 bg-black/85 flex items-center justify-center p-6">
          <div
            className="w-full max-w-[320px] rounded-3xl border bg-[#160D09] p-6 text-center"
            style={{ borderColor: theme.palette.accentGold }}
          >
            <div className="text-5xl mb-2">🪷</div>
            <h3 className="text-xl font-bold" style={{ color: theme.palette.accentGold }}>
              Sumeru Reached • Mala {sessionMalas}
            </h3>
            <p className="text-xs text-white/60 mt-1">{targetPerRound} Repetitions Completed</p>
            <p className="text-2xl font-bold my-4">{mantraHi}</p>
            <button
              onClick={() => setRoundDone(false)}
              className="w-full py-3 rounded-xl font-bold text-sm"
              style={{ backgroundColor: theme.palette.accentGold, color: "#140A04" }}
            >
              Turn Mala & Continue
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
