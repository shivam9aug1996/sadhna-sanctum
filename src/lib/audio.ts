let audioCtx: AudioContext | null = null;

function playTone(freq: number, duration: number, gainPeak: number, harmonic = 2) {
  if (typeof window === "undefined") return;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;
  if (!audioCtx) audioCtx = new AudioCtx();
  if (audioCtx.state === "suspended") audioCtx.resume();

  const now = audioCtx.currentTime;
  const osc1 = audioCtx.createOscillator();
  const osc2 = audioCtx.createOscillator();
  const gain = audioCtx.createGain();

  osc1.type = "sine";
  osc1.frequency.setValueAtTime(freq, now);
  osc2.type = "triangle";
  osc2.frequency.setValueAtTime(freq * harmonic, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc1.connect(gain);
  osc2.connect(gain);
  gain.connect(audioCtx.destination);

  osc1.start(now);
  osc2.start(now);
  osc1.stop(now + duration + 0.05);
  osc2.stop(now + duration + 0.05);
}

export function triggerBeadFeedback(soundEnabled: boolean) {
  if (typeof navigator !== "undefined" && navigator.vibrate) {
    navigator.vibrate(12);
  }
  if (soundEnabled) playTone(215, 0.09, 0.07, 2.3);
}

export function triggerRoundCompleteFeedback(soundEnabled: boolean) {
  if (typeof navigator !== "undefined" && navigator.vibrate) {
    navigator.vibrate([30, 60, 40]);
  }
  if (soundEnabled) playTone(528, 1.9, 0.14, 2.0);
}
