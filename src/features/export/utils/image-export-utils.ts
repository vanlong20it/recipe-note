import { getOrientedImageDimensions } from '@/src/features/editor/engine/image-transform';
import type { ImageRotation } from '@/src/features/editor/types/editor-document';
import type { ImageExportFormat } from '@/src/features/export/types/image-export';

export type ExportDimensionsRequest = {
  sourceWidth: number;
  sourceHeight: number;
  rotation: ImageRotation;
  targetWidth?: number;
  targetHeight?: number;
  allowUpscaling?: boolean;
};

const formatExtensions: Record<ImageExportFormat, string> = {
  jpeg: 'jpg',
  png: 'png',
  webp: 'webp',
};

export function calculateExportDimensions({
  sourceWidth,
  sourceHeight,
  rotation,
  targetWidth,
  targetHeight,
  allowUpscaling = false,
}: ExportDimensionsRequest) {
  if (sourceWidth <= 0 || sourceHeight <= 0) {
    throw new RangeError('Source dimensions must be positive.');
  }
  if (targetWidth !== undefined && targetWidth <= 0) {
    throw new RangeError('Target width must be positive.');
  }
  if (targetHeight !== undefined && targetHeight <= 0) {
    throw new RangeError('Target height must be positive.');
  }

  const oriented = getOrientedImageDimensions(
    sourceWidth,
    sourceHeight,
    rotation,
  );
  const widthScale = targetWidth ? targetWidth / oriented.width : Infinity;
  const heightScale = targetHeight ? targetHeight / oriented.height : Infinity;
  const requestedScale = Math.min(widthScale, heightScale);
  const scale = Number.isFinite(requestedScale)
    ? allowUpscaling
      ? requestedScale
      : Math.min(1, requestedScale)
    : 1;

  return {
    width: Math.max(1, Math.round(oriented.width * scale)),
    height: Math.max(1, Math.round(oriented.height * scale)),
  };
}

export function sanitizeExportFilename(
  filename: string | undefined,
  format: ImageExportFormat,
) {
  const fallback = `photo-recipe-${Date.now()}`;
  const withoutExtension = (filename?.trim() || fallback).replace(
    /\.[a-z0-9]+$/i,
    '',
  );
  const safeName = withoutExtension
    .normalize('NFKD')
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);

  return `${safeName || fallback}.${formatExtensions[format]}`;
}

export function getExportMimeType(format: ImageExportFormat) {
  return format === 'jpeg' ? 'image/jpeg' : `image/${format}`;
}
