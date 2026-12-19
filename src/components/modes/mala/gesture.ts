import { MALA_PULL_COMMIT_PX, MALA_TAP_MAX_MOVE_PX } from "./constants";

export type MalaGestureResult = "tap" | "commit" | "cancel";

/** Classify pointer release from tracked downward movement. */
export function classifyMalaRelease(maxDownwardPx: number): MalaGestureResult {
  if (maxDownwardPx <= MALA_TAP_MAX_MOVE_PX) return "tap";
  if (maxDownwardPx >= MALA_PULL_COMMIT_PX) return "commit";
  return "cancel";
}