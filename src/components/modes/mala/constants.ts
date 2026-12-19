/** Pixel height of one bead slot on the vertical strand. */
export const MALA_BEAD_SLOT_PX = 86;

/** Pull must reach this fraction of one slot (on release) to count. */
export const MALA_PULL_COMMIT_RATIO = 0.92;

export const MALA_PULL_COMMIT_PX = Math.round(MALA_BEAD_SLOT_PX * MALA_PULL_COMMIT_RATIO);

/** Movement below this is treated as a deliberate tap (px). */
export const MALA_TAP_MAX_MOVE_PX = 10;

export const MALA_VISIBLE_OFFSETS = [-2, -1, 0, 1, 2] as const;