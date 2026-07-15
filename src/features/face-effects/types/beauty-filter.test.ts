import {
  BEAUTY_PRESETS,
  clampBeautyAdjustments,
  createDefaultBeautyAdjustments,
} from '@/src/features/face-effects/types/beauty-filter';
import { describe, expect, it } from '@jest/globals';

describe('beauty filter values', () => {
  it('keeps defaults neutral and clamps controls to safe ranges', () => {
    expect(createDefaultBeautyAdjustments()).toEqual({
      smooth: 0,
      brighten: 0,
      pink: 0,
      warmth: 0,
      glow: 0,
    });
    expect(
      clampBeautyAdjustments({
        smooth: 120,
        brighten: -2,
        pink: 40,
        warmth: -50,
        glow: 31,
      }),
    ).toEqual({ smooth: 100, brighten: 0, pink: 30, warmth: -30, glow: 30 });
    expect(BEAUTY_PRESETS).toHaveLength(6);
  });
});
