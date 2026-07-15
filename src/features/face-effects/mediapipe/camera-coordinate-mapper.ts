import type {
  CameraCoordinateMapper,
  Point,
} from '@/src/features/face-effects/types/face-landmarks';
import type { ImageRotation } from '@/src/features/editor/types/editor-document';

type CoordinateMapperOptions = {
  frameWidth: number;
  frameHeight: number;
  previewWidth: number;
  previewHeight: number;
  exportWidth: number;
  exportHeight: number;
  rotation: ImageRotation;
  mirrorPreview: boolean;
  mirrorExport: boolean;
  resizeMode: 'cover' | 'contain';
};

export function createCameraCoordinateMapper(
  options: CoordinateMapperOptions,
): CameraCoordinateMapper {
  const quarterTurn = options.rotation === 90 || options.rotation === 270;
  const orientedWidth = quarterTurn ? options.frameHeight : options.frameWidth;
  const orientedHeight = quarterTurn ? options.frameWidth : options.frameHeight;
  const scale = options.resizeMode === 'cover'
    ? Math.max(
        options.previewWidth / orientedWidth,
        options.previewHeight / orientedHeight,
      )
    : Math.min(
        options.previewWidth / orientedWidth,
        options.previewHeight / orientedHeight,
      );
  const renderedWidth = orientedWidth * scale;
  const renderedHeight = orientedHeight * scale;
  const offsetX = (options.previewWidth - renderedWidth) / 2;
  const offsetY = (options.previewHeight - renderedHeight) / 2;

  return {
    framePointToPreview(point) {
      const normalized = rotateNormalizedPoint(
        { x: point.x / options.frameWidth, y: point.y / options.frameHeight },
        options.rotation,
      );
      const x = options.mirrorPreview ? 1 - normalized.x : normalized.x;
      return {
        x: offsetX + x * renderedWidth,
        y: offsetY + normalized.y * renderedHeight,
      };
    },
    previewPointToExport(point) {
      let x = (point.x - offsetX) / renderedWidth;
      const y = (point.y - offsetY) / renderedHeight;
      if (options.mirrorPreview) x = 1 - x;
      if (options.mirrorExport) x = 1 - x;
      return {
        x: x * options.exportWidth,
        y: y * options.exportHeight,
      };
    },
  };
}

function rotateNormalizedPoint(point: Point, rotation: ImageRotation): Point {
  if (rotation === 90) return { x: 1 - point.y, y: point.x };
  if (rotation === 180) return { x: 1 - point.x, y: 1 - point.y };
  if (rotation === 270) return { x: point.y, y: 1 - point.x };
  return point;
}
