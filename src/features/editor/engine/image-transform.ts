import type {
  ImageRotation,
  ImageTransform,
} from '@/src/features/editor/types/editor-document';

export type RotationDirection = 'left' | 'right';
export type FlipAxis = 'horizontal' | 'vertical';

export function normalizeRotation(rotation: number): ImageRotation {
  const normalized = ((rotation % 360) + 360) % 360;

  if (
    normalized === 0 ||
    normalized === 90 ||
    normalized === 180 ||
    normalized === 270
  ) {
    return normalized;
  }

  throw new RangeError('Rotation must be a multiple of 90 degrees.');
}

export function rotateImageTransform(
  transform: ImageTransform,
  direction: RotationDirection,
): ImageTransform {
  return {
    ...transform,
    rotation: normalizeRotation(
      transform.rotation + (direction === 'right' ? 90 : -90),
    ),
  };
}

export function flipImageTransform(
  transform: ImageTransform,
  axis: FlipAxis,
): ImageTransform {
  return axis === 'horizontal'
    ? { ...transform, flipHorizontal: !transform.flipHorizontal }
    : { ...transform, flipVertical: !transform.flipVertical };
}

export function getOrientedImageDimensions(
  width: number,
  height: number,
  rotation: ImageRotation,
) {
  return rotation === 90 || rotation === 270
    ? { width: height, height: width }
    : { width, height };
}

export function getContainedImageRect(
  sourceWidth: number,
  sourceHeight: number,
  containerWidth: number,
  containerHeight: number,
  rotation: ImageRotation,
  inset = 0,
) {
  const availableWidth = Math.max(0, containerWidth - inset * 2);
  const availableHeight = Math.max(0, containerHeight - inset * 2);
  const oriented = getOrientedImageDimensions(
    sourceWidth,
    sourceHeight,
    rotation,
  );
  const scale = Math.min(
    availableWidth / oriented.width,
    availableHeight / oriented.height,
  );
  const width = sourceWidth * scale;
  const height = sourceHeight * scale;

  return {
    x: (containerWidth - width) / 2,
    y: (containerHeight - height) / 2,
    width,
    height,
  };
}

export function getCanonicalImageTransform(
  transform: ImageTransform,
): [{ rotate: number }, { scaleX: number }, { scaleY: number }] {
  return [
    { rotate: (transform.rotation * Math.PI) / 180 },
    { scaleX: transform.flipHorizontal ? -1 : 1 },
    { scaleY: transform.flipVertical ? -1 : 1 },
  ];
}

export function areImageTransformsEqual(
  left: ImageTransform,
  right: ImageTransform,
) {
  return (
    left.rotation === right.rotation &&
    left.flipHorizontal === right.flipHorizontal &&
    left.flipVertical === right.flipVertical
  );
}
