/** Vertical distance for one bead step (px). */
export const MALA_BEAD_SLOT_PX = 76;

/** Release pull ≥ this fraction of one bead slot → count (55%). */
export const MALA_PULL_COMMIT_RATIO = 0.55;

export const MALA_PULL_COMMIT_PX = Math.round(MALA_BEAD_SLOT_PX * MALA_PULL_COMMIT_RATIO);

/** Movement above this is a drag, not a tap (px). */
export const MALA_TAP_MAX_MOVE_PX = 10;

/** Rubber-band after one full slot (multiplier on extra pull). */
export const MALA_PULL_RUBBER_BAND = 0.22;