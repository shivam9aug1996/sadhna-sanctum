import { MALA_BEAD_SLOT_PX } from "./constants";

function releaseAnimations(el: HTMLElement) {
  for (const anim of el.getAnimations()) anim.cancel();
}

export function applyStrandY(el: HTMLElement, y: number) {
  releaseAnimations(el);
  el.style.transform = `translate3d(0, ${y}px, 0)`;
}

/** Slide down by one bead; leaves strand at the end offset (caller resets after index update). */
export function slideStrandDown(el: HTMLElement, fromY: number): Promise<void> {
  const toY = fromY + MALA_BEAD_SLOT_PX;
  applyStrandY(el, fromY);
  const anim = el.animate(
    [
      { transform: `translate3d(0, ${fromY}px, 0)` },
      { transform: `translate3d(0, ${toY}px, 0)` },
    ],
    { duration: 260, easing: "cubic-bezier(0.25, 0.9, 0.3, 1)", fill: "forwards" },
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