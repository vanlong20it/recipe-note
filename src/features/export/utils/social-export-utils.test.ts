import {
  facebookStoryPreset,
  instagramPortraitPreset,
} from '@/src/features/export/presets/social-export-presets';
import {
  calculateImageFitRect,
  estimateExportFileSize,
  getAdaptiveQualitySteps,
} from '@/src/features/export/utils/social-export-utils';
import { expect, it } from '@jest/globals';

it('maps social presets to their exact output sizes', () => {
  expect([instagramPortraitPreset.width, instagramPortraitPreset.height]).toEqual([
    1080, 1440,
  ]);
  expect([facebookStoryPreset.width, facebookStoryPreset.height]).toEqual([
    1080, 1920,
  ]);
});

it('contains or covers without stretching the image', () => {
  const contain = calculateImageFitRect({
    sourceWidth: 6000,
    sourceHeight: 4000,
    canvasWidth: 1080,
    canvasHeight: 1440,
    rotation: 0,
    mode: 'contain',
  });
  const cover = calculateImageFitRect({
    sourceWidth: 6000,
    sourceHeight: 4000,
    canvasWidth: 1080,
    canvasHeight: 1440,
    rotation: 0,
    mode: 'cover',
  });

  expect(contain.width / contain.height).toBeCloseTo(1.5);
  expect(cover.width / cover.height).toBeCloseTo(1.5);
  expect(contain.width).toBe(1080);
  expect(cover.height).toBe(1440);
});

it('estimates a finite positive file size', () => {
  expect(estimateExportFileSize(1080, 1440, 'jpeg', 0.92)).toBeGreaterThan(0);
});

it('creates adaptive JPEG quality steps from the original render', () => {
  expect(getAdaptiveQualitySteps(0.92)).toEqual([0.92, 0.88, 0.84]);
});
