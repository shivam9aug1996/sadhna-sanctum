import { MALA_BEAD_SLOT_PX } from "./constants";

function setTranslateY(el: HTMLElement, y: number) {
  el.style.transform = `translate3d(0, ${y}px, 0)`;
}

export function setStrandTranslateY(el: HTMLElement, y: number) {
  setTranslateY(el, y);
}

export async function snapStrandBack(el: HTMLElement, fromY: number): Promise<void> {
  if (fromY <= 0.5) {
    setTranslateY(el, 0);
    return;
  }
  const anim = el.animate(
    [
      { transform: `translate3d(0, ${fromY}px, 0)` },
      { transform: "translate3d(0, 0px, 0)" },
    ],
    { duration: 220, easing: "cubic-bezier(0.33, 1, 0.68, 1)", fill: "forwards" },
  );
  await anim.finished;
  setTranslateY(el, 0);
}

/** Slide strand down by one bead, then reset transform (caller updates index). */
export async function advanceStrandOneBead(el: HTMLElement, fromY: number): Promise<void> {
  const toY = fromY + MALA_BEAD_SLOT_PX;
  const anim = el.animate(
    [
      { transform: `translate3d(0, ${fromY}px, 0)` },
      { transform: `translate3d(0, ${toY}px, 0)` },
    ],
    { duration: 320, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" },
  );
  await anim.finished;
  setTranslateY(el, 0);
}