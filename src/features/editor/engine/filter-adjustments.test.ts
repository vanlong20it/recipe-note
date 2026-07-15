import {
  applyPresetIntensity,
  exposureToShaderValue,
  resetFilterTool,
  toFilterUniforms,
} from '@/src/features/editor/engine/filter-adjustments';
import { createDefaultImageAdjustments } from '@/src/features/editor/types/editor-document';
import { describe, expect, it } from '@jest/globals';

describe('filter adjustments', () => {
  it('maps exposure stops to a light multiplier', () => {
    expect(exposureToShaderValue(-1)).toBe(0.5);
    expect(exposureToShaderValue(0)).toBe(1);
    expect(exposureToShaderValue(2)).toBe(4);
  });

  it('maps UI values to normalized shader uniforms', () => {
    const adjustments = {
      ...createDefaultImageAdjustments(),
      brightness: 50,
      temperature: -25,
      vignette: 80,
    };

    expect(toFilterUniforms(adjustments, 1080, 1440)).toMatchObject({
      resolution: [1080, 1440],
      brightness: 0.5,
      temperature: -0.25,
      vignette: 0.8,
    });
  });

  it('clamps preset intensity and can reset one tool', () => {
    const preset = {
      ...createDefaultImageAdjustments(),
      contrast: 80,
      grain: 20,
    };

    expect(applyPresetIntensity(preset, 0.5)).toMatchObject({
      contrast: 40,
      grain: 10,
    });
    expect(applyPresetIntensity(preset, 2).contrast).toBe(80);
    expect(resetFilterTool(preset, 'contrast').contrast).toBe(0);
  });
});
