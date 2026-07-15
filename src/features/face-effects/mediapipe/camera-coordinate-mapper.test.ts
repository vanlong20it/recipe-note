import { createCameraCoordinateMapper } from '@/src/features/face-effects/mediapipe/camera-coordinate-mapper';
import { expect, it } from '@jest/globals';

it('maps rotation, aspect-fill and front-camera mirroring consistently', () => {
  const mapper = createCameraCoordinateMapper({
    frameWidth: 1920,
    frameHeight: 1080,
    previewWidth: 300,
    previewHeight: 600,
    exportWidth: 1080,
    exportHeight: 1920,
    rotation: 90,
    mirrorPreview: true,
    mirrorExport: false,
    resizeMode: 'cover',
  });

  const previewCenter = mapper.framePointToPreview({ x: 960, y: 540 });
  expect(previewCenter.x).toBeCloseTo(150);
  expect(previewCenter.y).toBeCloseTo(300);
  expect(mapper.previewPointToExport(previewCenter)).toEqual({ x: 540, y: 960 });
});
