import { getPhotoboothExportDimensions } from '@/src/features/photobooth/presets/photobooth-export-presets';
import { expect, it } from '@jest/globals';

it('keeps the original layout ratio and maps fixed presets exactly', () => {
  expect(
    getPhotoboothExportDimensions({
      presetId: 'original-layout',
      layoutAspectRatio: 0.5,
      longEdge: 2400,
      printWidth: 1200,
      printHeight: 1800,
    }),
  ).toEqual({ width: 1200, height: 2400 });

  expect(
    getPhotoboothExportDimensions({
      presetId: 'instagram-story',
      layoutAspectRatio: 1,
      longEdge: 2400,
      printWidth: 1200,
      printHeight: 1800,
    }),
  ).toEqual({ width: 1080, height: 1920 });
});
