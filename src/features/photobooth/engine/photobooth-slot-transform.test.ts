import {
  createDefaultPhotoboothSlotEdit,
  getSlotPhotoGeometry,
  reorderAt,
} from '@/src/features/photobooth/engine/photobooth-slot-transform';
import { describe, expect, it } from '@jest/globals';

describe('photobooth slot transform', () => {
  it('creates independent default edits', () => {
    const first = createDefaultPhotoboothSlotEdit();
    const second = createDefaultPhotoboothSlotEdit();

    expect(first).toEqual(second);
    expect(first).not.toBe(second);
  });

  it('keeps a quarter-turned photo covering its frame', () => {
    expect(
      getSlotPhotoGeometry({
        sourceWidth: 4000,
        sourceHeight: 3000,
        frameWidth: 300,
        frameHeight: 400,
        rotation: 90,
        crop: { scale: 1, translateX: 0, translateY: 0 },
      }),
    ).toEqual({ width: 400, height: 300, translateX: 0, translateY: 0 });
  });

  it('moves a photo without mutating the original order', () => {
    const original = ['one', 'two', 'three'];

    expect(reorderAt(original, 0, 1)).toEqual(['two', 'one', 'three']);
    expect(original).toEqual(['one', 'two', 'three']);
  });
});
