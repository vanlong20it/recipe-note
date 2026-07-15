import {
  calculateExportDimensions,
  sanitizeExportFilename,
} from '@/src/features/export/utils/image-export-utils';
import { expect, it } from '@jest/globals';

it('swaps output dimensions after a quarter turn', () => {
  expect(
    calculateExportDimensions({
      sourceWidth: 6000,
      sourceHeight: 4000,
      rotation: 90,
    }),
  ).toEqual({ width: 4000, height: 6000 });
});

it('preserves aspect ratio and avoids upscaling by default', () => {
  expect(
    calculateExportDimensions({
      sourceWidth: 6000,
      sourceHeight: 4000,
      rotation: 0,
      targetWidth: 1080,
      targetHeight: 1080,
    }),
  ).toEqual({ width: 1080, height: 720 });

  expect(
    calculateExportDimensions({
      sourceWidth: 600,
      sourceHeight: 400,
      rotation: 0,
      targetWidth: 1080,
    }),
  ).toEqual({ width: 600, height: 400 });
});

it('sanitizes filenames and applies the selected extension', () => {
  expect(sanitizeExportFilename('  My Nikon / photo.JPG  ', 'webp')).toBe(
    'My-Nikon-photo.webp',
  );
});
