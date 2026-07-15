export const LANDMARK_INTERPOLATION_DURATION_MS = 120;

export function getLandmarkInterpolationProgress(
  startedAtMs: number,
  nowMs: number,
  durationMs = LANDMARK_INTERPOLATION_DURATION_MS,
) {
  'worklet';
  if (durationMs <= 0) return 1;
  return Math.max(0, Math.min(1, (nowMs - startedAtMs) / durationMs));
}
