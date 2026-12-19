function releaseAnimations(el: HTMLElement) {
  for (const anim of el.getAnimations()) anim.cancel();
}

export function applyStrandY(el: HTMLElement, y: number) {
  releaseAnimations(el);
  el.style.transform = `translate3d(0, ${y}px, 0)`;
}

export function readStrandY(el: HTMLElement): number {
  const t = getComputedStyle(el).transform;
  if (!t || t === "none") return 0;
  const match = t.match(/matrix\(([^)]+)\)/);
  if (!match) return 0;
  const parts = match[1].split(",").map((n) => Number(n.trim()));
  return parts.length === 6 ? parts[5] : 0;
}

/** Keep a listener in step with the strand until its animation ends. */
export function watchStrandY(el: HTMLElement, onY: (y: number) => void): Promise<void> {
  return new Promise((resolve) => {
    const tick = () => {
      onY(readStrandY(el));
      if (el.getAnimations().length === 0) {
        resolve();
        return;
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}

/** Ease the strand to an exact offset. Does not travel past `toY`. */
export function settleStrand(el: HTMLElement, fromY: number, toY: number): Promise<void> {
  if (Math.abs(toY - fromY) < 1.5) {
    applyStrandY(el, toY);
    return Promise.resolve();
  }
  const anim = el.animate(
    [
      { transform: `translate3d(0, ${fromY}px, 0)` },
      { transform: `translate3d(0, ${toY}px, 0)` },
    ],
    { duration: 140, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)", fill: "forwards" },
  );
  return anim.finished.then(() => {
    releaseAnimations(el);
    el.style.transform = `translate3d(0, ${toY}px, 0)`;
  });
}

export function snapStrandHome(el: HTMLElement, fromY: number): Promise<void> {
  if (fromY < 2) {
    applyStrandY(el, 0);
    return Promise.resolve();
  }
  const anim = el.animate(
    [
      { transform: `translate3d(0, ${fromY}px, 0)` },
      { transform: "translate3d(0, 0px, 0)" },
    ],
    { duration: 180, easing: "ease-out", fill: "forwards" },
  );
  return anim.finished.then(() => {
    releaseAnimations(el);
    el.style.transform = "translate3d(0, 0px, 0)";
  });
}