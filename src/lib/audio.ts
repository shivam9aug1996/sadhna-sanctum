let tickEl: HTMLAudioElement | null = null;
let bellEl: HTMLAudioElement | null = null;
let unlockEl: HTMLAudioElement | null = null;
let unlocked = false;
let arming = false;
let tickToken = 0;
let bellToken = 0;
let watchingVisibility = false;
let playState: "idle" | "pending" | "ok" | "failed" = "idle";
let pendingRetry: (() => void) | null = null;

function watchVisibility() {
  if (watchingVisibility || typeof document === "undefined") return;
  watchingVisibility = true;
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
      unlocked = false;
      arming = false;
    }
  });
}

function wavBytes(samples: Float32Array, sampleRate: number): Uint8Array {
  const n = samples.length;
  const bytes = new Uint8Array(44 + n * 2);
  const view = new DataView(bytes.buffer);
  const write = (offset: number, text: string) => {
    for (let i = 0; i < text.length; i++) bytes[offset + i] = text.charCodeAt(i);
  };
  write(0, "RIFF");
  view.setUint32(4, 36 + n * 2, true);
  write(8, "WAVE");
  write(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  write(36, "data");
  view.setUint32(40, n * 2, true);
  let offset = 44;
  for (let i = 0; i < n; i++) {
    const sample = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
    offset += 2;
  }
  return bytes;
}

function clipUrl(samples: Float32Array, sampleRate: number): string {
  const bytes = wavBytes(samples, sampleRate);
  const copy = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(copy).set(bytes);
  return URL.createObjectURL(new Blob([copy], { type: "audio/wav" }));
}

function makeClip(url: string): HTMLAudioElement {
  const el = new Audio();
  el.preload = "auto";
  el.src = url;
  el.setAttribute("playsinline", "true");
  el.load();
  return el;
}

function tickSamples(sampleRate: number): Float32Array {
  const n = Math.floor(sampleRate * 0.09);
  const data = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / sampleRate;
    const body = Math.sin(2 * Math.PI * 168 * t) * Math.exp(-t * 24);
    const wood = Math.sin(2 * Math.PI * 390 * t) * Math.exp(-t * 46);
    const noise = (Math.random() * 2 - 1) * Math.exp(-t * 64);
    data[i] = (body * 0.82 + wood * 0.34 + noise * 0.2) * 0.95;
  }
  return data;
}

function bellSamples(sampleRate: number): Float32Array {
  const n = Math.floor(sampleRate * 0.85);
  const data = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / sampleRate;
    const env = Math.exp(-t * 3.2);
    const tone =
      Math.sin(2 * Math.PI * 528 * t) +
      Math.sin(2 * Math.PI * 792 * t) * 0.32 +
      Math.sin(2 * Math.PI * 1056 * t) * 0.12;
    data[i] = tone * env * 0.48;
  }
  return data;
}

function unlockSamples(sampleRate: number): Float32Array {
  const n = Math.floor(sampleRate * 0.03);
  const data = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / sampleRate;
    data[i] = (Math.random() * 2 - 1) * Math.exp(-t * 90) * 0.04;
  }
  return data;
}

function ensureClips() {
  if (tickEl && bellEl && unlockEl) return;
  const sampleRate = 22050;
  tickEl = makeClip(clipUrl(tickSamples(sampleRate), sampleRate));
  bellEl = makeClip(clipUrl(bellSamples(sampleRate), sampleRate));
  unlockEl = makeClip(clipUrl(unlockSamples(sampleRate), sampleRate));
}

function wakeClip(el: HTMLAudioElement, token: () => number) {
  const seen = token();
  el.volume = 0.02;
  void el
    .play()
    .then(() => {
      if (seen !== token()) return;
      el.pause();
      el.currentTime = 0;
      el.volume = 1;
    })
    .catch(() => {});
}

/** Wake the phone's sound on the finger-down itself. Safe to call on every touch. */
export function primeAudio() {
  if (typeof window === "undefined") return;
  watchVisibility();
  ensureClips();
  if (!unlockEl || !tickEl || !bellEl || unlocked || arming) return;
  arming = true;
  unlockEl.volume = 1;
  void unlockEl
    .play()
    .then(() => {
      unlocked = true;
      unlockEl?.pause();
      if (unlockEl) unlockEl.currentTime = 0;
      arming = false;
    })
    .catch(() => {
      arming = false;
    });
  wakeClip(tickEl, () => tickToken);
  wakeClip(bellEl, () => bellToken);
}

function playClip(el: HTMLAudioElement, bump: () => void, retry: () => void) {
  bump();
  playState = "pending";
  pendingRetry = retry;
  el.volume = 1;
  try {
    el.currentTime = 0;
  } catch {
    /* clip is not ready yet; play() still starts it from the beginning */
  }
  void el
    .play()
    .then(() => {
      unlocked = true;
      playState = "ok";
      pendingRetry = null;
    })
    .catch(() => {
      playState = "failed";
    });
}

/** Try the tick again from a later touch event if the phone blocked the first one. */
export function retryBlockedSound() {
  if (playState !== "failed" || !pendingRetry) return;
  const retry = pendingRetry;
  pendingRetry = null;
  playState = "idle";
  retry();
}

function pulse(ms: number | number[]) {
  if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
    navigator.vibrate(ms);
  }
}

/** Feel the knot while the finger is still down. Phones that block vibration ignore this. */
export function triggerKnotHaptic() {
  pulse(12);
}

function playBeadSound(soundEnabled: boolean) {
  if (!soundEnabled || typeof window === "undefined") return;
  ensureClips();
  if (!tickEl) return;
  const el = tickEl;
  playClip(
    el,
    () => {
      tickToken += 1;
    },
    () => playBeadSound(soundEnabled),
  );
}

function playBellSound(soundEnabled: boolean) {
  if (!soundEnabled || typeof window === "undefined") return;
  ensureClips();
  if (!bellEl) return;
  const el = bellEl;
  playClip(
    el,
    () => {
      bellToken += 1;
    },
    () => playBellSound(soundEnabled),
  );
}

export function triggerBeadFeedback(soundEnabled: boolean) {
  pulse(20);
  playBeadSound(soundEnabled);
}

export function triggerRoundCompleteFeedback(soundEnabled: boolean) {
  pulse([24, 50, 36]);
  playBellSound(soundEnabled);
}
