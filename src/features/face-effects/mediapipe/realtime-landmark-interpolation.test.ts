import {
  getLandmarkInterpolationProgress,
} from '@/src/features/face-effects/mediapipe/realtime-landmark-interpolation';
import { expect, it } from '@jest/globals';

it('clamps realtime landmark interpolation between zero and one', () => {
  expect(getLandmarkInterpolationProgress(100, 50)).toBe(0);
  expect(getLandmarkInterpolationProgress(100, 160)).toBe(0.5);
  expect(getLandmarkInterpolationProgress(100, 240)).toBe(1);
});
