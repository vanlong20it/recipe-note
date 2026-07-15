import {
  flipImageTransform,
  getCanonicalImageTransform,
  getContainedImageRect,
  getOrientedImageDimensions,
  normalizeRotation,
  rotateImageTransform,
} from '@/src/features/editor/engine/image-transform';
import { createDefaultImageTransform } from '@/src/features/editor/types/editor-document';
import { expect, it } from '@jest/globals';

it('normalizes repeated left and right rotations', () => {
  expect(normalizeRotation(-90)).toBe(270);
  expect(normalizeRotation(360)).toBe(0);
  expect(normalizeRotation(450)).toBe(90);

  let rightTransform = createDefaultImageTransform();
  let leftTransform = createDefaultImageTransform();

  for (let index = 0; index < 4; index += 1) {
    rightTransform = rotateImageTransform(rightTransform, 'right');
    leftTransform = rotateImageTransform(leftTransform, 'left');
  }

  expect(rightTransform.rotation).toBe(0);
  expect(leftTransform.rotation).toBe(0);
});

it('returns to the original state after flipping each axis twice', () => {
  const initial = createDefaultImageTransform();
  const horizontal = flipImageTransform(
    flipImageTransform(initial, 'horizontal'),
    'horizontal',
  );
  const vertical = flipImageTransform(
    flipImageTransform(initial, 'vertical'),
    'vertical',
  );

  expect(horizontal).toEqual(initial);
  expect(vertical).toEqual(initial);
});

it('defines rotate then horizontal and vertical flip in canonical order', () => {
  const transform = {
    rotation: 90,
    flipHorizontal: true,
    flipVertical: true,
  } as const;

  expect(getCanonicalImageTransform(transform)).toEqual([
    { rotate: Math.PI / 2 },
    { scaleX: -1 },
    { scaleY: -1 },
  ]);
});

it('fits quarter-turn images without changing their aspect ratio', () => {
  expect(getOrientedImageDimensions(200, 100, 90)).toEqual({
    width: 100,
    height: 200,
  });
  expect(getContainedImageRect(200, 100, 100, 200, 90)).toEqual({
    x: -50,
    y: 50,
    width: 200,
    height: 100,
  });
});
