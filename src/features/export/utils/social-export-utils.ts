import { getOrientedImageDimensions } from '@/src/features/editor/engine/image-transform';
import type { ImageRotation } from '@/src/features/editor/types/editor-document';
import type { ImageExportFormat } from '@/src/features/export/types/image-export';

export type ImageFitRectRequest = {
  sourceWidth: number;
  sourceHeight: number;
  canvasWidth: number;
  canvasHeight: number;
  rotation: ImageRotation;
  mode: 'contain' | 'cover';
  allowUpscaling?: boolean;
};

export function calculateImageFitRect({
  sourceWidth,
  sourceHeight,
  canvasWidth,
  canvasHeight,
  rotation,
  mode,
  allowUpscaling = false,
}: ImageFitRectRequest) {
  const oriented = getOrientedImageDimensions(
    sourceWidth,
    sourceHeight,
    rotation,
  );
  const scaleForWidth = canvasWidth / oriented.width;
  const scaleForHeight = canvasHeight / oriented.height;
  const requestedScale =
    mode === 'cover'
      ? Math.max(scaleForWidth, scaleForHeight)
      : Math.min(scaleForWidth, scaleForHeight);
  const scale = allowUpscaling ? requestedScale : Math.min(1, requestedScale);
  const width = sourceWidth * scale;
  const height = sourceHeight * scale;

  return {
    x: (canvasWidth - width) / 2,
    y: (canvasHeight - height) / 2,
    width,
    height,
  };
}

export function estimateExportFileSize(
  width: number,
  height: number,
  format: ImageExportFormat,
  quality: number,
) {
  const pixels = width * height;
  if (format === 'png') return Math.round(pixels * 2.2);
  if (format === 'webp') return Math.round(pixels * (0.12 + quality * 0.28));
  return Math.round(pixels * (0.16 + quality * 0.44));
}

export function getAdaptiveQualitySteps(quality: number, minimumQuality = 0.84) {
  const steps: number[] = [];
  let current = quality;

  while (current > minimumQuality) {
    steps.push(Number(current.toFixed(2)));
    current -= 0.04;
  }
  if (steps.at(-1) !== minimumQuality) steps.push(minimumQuality);

  return steps;
}
