function pulse(ms: number | number[]) {
  if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
    navigator.vibrate(ms);
  }
}

/** Feel the knot while the finger is still down. Phones that block vibration ignore this. */
export function triggerKnotHaptic() {
  pulse(12);
}

export function triggerBeadHaptic() {
  pulse(20);
}

export function triggerRoundHaptic() {
  pulse([24, 50, 36]);
}
