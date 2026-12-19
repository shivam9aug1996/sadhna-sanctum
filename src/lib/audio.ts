let audioCtx: AudioContext | null = null;
let watchingVisibility = false;

function createContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  audioCtx = new AudioCtx();
  return audioCtx;
}

function context(): AudioContext | null {
  if (audioCtx && audioCtx.state === "closed") audioCtx = null;
  if (!audioCtx) return createContext();
  return audioCtx;
}

function isAsleep(state: string) {
  return state === "suspended" || state === "interrupted";
}

function watchVisibility() {
  if (watchingVisibility || typeof document === "undefined") return;
  watchingVisibility = true;
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") primeAudio();
  });
}

/** Phones ignore sound until a real touch starts the engine. Do that inside the touch. */
function unlock(ctx: AudioContext) {
  if (isAsleep(ctx.state)) void ctx.resume();
  if (ctx.state === "running") return;
  const buffer = ctx.createBuffer(1, 1, ctx.sampleRate);
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.connect(ctx.destination);
  try {
    source.start(0);
  } catch {
    /* already started */
  }
}

/** Start or wake sound. Safe to call on every touch, including after the tab was hidden. */
export function primeAudio() {
  watchVisibility();
  const ctx = context();
  if (ctx) unlock(ctx);
}

function playInGesture(play: (ctx: AudioContext) => void) {
  const ctx = context();
  if (!ctx) return;
  unlock(ctx);
  // Start the tick in this same touch. Waiting for resume() drops the first several beads.
  try {
    play(ctx);
  } catch {
    void ctx.resume().then(() => {
      if (ctx.state === "running") play(ctx);
    });
  }
}

function pulse(ms: number | number[]) {
  if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
    navigator.vibrate(ms);
  }
}

function playTone(ctx: AudioContext, freq: number, duration: number, gainPeak: number, harmonic = 2) {
  const now = ctx.currentTime;
  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const gain = ctx.createGain();

  osc1.type = "sine";
  osc1.frequency.setValueAtTime(freq, now);
  osc2.type = "triangle";
  osc2.frequency.setValueAtTime(freq * harmonic, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc1.connect(gain);
  osc2.connect(gain);
  gain.connect(ctx.destination);
  osc1.start(now);
  osc2.start(now);
  osc1.stop(now + duration + 0.02);
  osc2.stop(now + duration + 0.02);
}

function playWoodTick(ctx: AudioContext) {
  const duration = 0.055;
  const length = Math.max(1, Math.floor(ctx.sampleRate * duration));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 2.4);
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 380;
  filter.Q.value = 0.8;
  const gain = ctx.createGain();
  gain.gain.value = 0.55;
  noise.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  noise.start();

  playTone(ctx, 128, 0.07, 0.22, 1.5);
}

/** Feel the knot while the finger is still down. Phones that block vibration ignore this. */
export function triggerKnotHaptic() {
  pulse(12);
}

export function triggerBeadFeedback(soundEnabled: boolean) {
  pulse(20);
  if (soundEnabled) playInGesture(playWoodTick);
}

export function triggerRoundCompleteFeedback(soundEnabled: boolean) {
  pulse([24, 50, 36]);
  if (soundEnabled) playInGesture((ctx) => playTone(ctx, 528, 1.15, 0.2, 2));
}