import {
  createDefaultImageTransform,
  type ImageRotation,
} from '@/src/features/editor/types/editor-document';
import type {
  PhotoboothSlotCrop,
  PhotoboothSlotEdit,
} from '@/src/features/photobooth/types/photobooth';

export function createDefaultPhotoboothSlotCrop(): PhotoboothSlotCrop {
  return { scale: 1, translateX: 0, translateY: 0 };
}

export function createDefaultPhotoboothSlotEdit(): PhotoboothSlotEdit {
  return {
    transform: createDefaultImageTransform(),
    crop: createDefaultPhotoboothSlotCrop(),
  };
}

export function createPhotoboothSlotEdits(count: number) {
  return Array.from({ length: count }, createDefaultPhotoboothSlotEdit);
}

export function getSlotPhotoGeometry(input: {
  sourceWidth: number;
  sourceHeight: number;
  frameWidth: number;
  frameHeight: number;
  rotation: ImageRotation;
  crop: PhotoboothSlotCrop;
}) {
  const isQuarterTurn = input.rotation === 90 || input.rotation === 270;
  const orientedWidth = isQuarterTurn ? input.sourceHeight : input.sourceWidth;
  const orientedHeight = isQuarterTurn ? input.sourceWidth : input.sourceHeight;
  const coverScale = Math.max(
    input.frameWidth / orientedWidth,
    input.frameHeight / orientedHeight,
  );

  return {
    width: input.sourceWidth * coverScale * input.crop.scale,
    height: input.sourceHeight * coverScale * input.crop.scale,
    translateX: input.crop.translateX * input.frameWidth,
    translateY: input.crop.translateY * input.frameHeight,
  };
}

export function reorderAt<T>(items: T[], from: number, to: number): T[] {
  if (from === to || from < 0 || to < 0 || from >= items.length || to >= items.length) {
    return items;
  }
  const next = [...items];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}
