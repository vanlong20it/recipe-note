import {
  createDefaultImageAdjustments,
  type ImageAdjustments,
} from '@/src/features/editor/types/editor-document';

export type FilterTool =
  | 'exposure'
  | 'brightness'
  | 'contrast'
  | 'temperature'
  | 'tint'
  | 'saturation'
  | 'fade'
  | 'vignette'
  | 'grain';

export type FilterToolDefinition = {
  key: FilterTool;
  label: string;
  min: number;
  max: number;
  step: number;
};

export const FILTER_TOOLS: readonly FilterToolDefinition[] = [
  { key: 'exposure', label: 'Exposure', min: -2, max: 2, step: 0.1 },
  { key: 'brightness', label: 'Brightness', min: -100, max: 100, step: 1 },
  { key: 'contrast', label: 'Contrast', min: -100, max: 100, step: 1 },
  { key: 'temperature', label: 'Temperature', min: -100, max: 100, step: 1 },
  { key: 'tint', label: 'Tint', min: -100, max: 100, step: 1 },
  { key: 'saturation', label: 'Saturation', min: -100, max: 100, step: 1 },
  { key: 'fade', label: 'Fade', min: 0, max: 100, step: 1 },
  { key: 'vignette', label: 'Vignette', min: 0, max: 100, step: 1 },
  { key: 'grain', label: 'Grain', min: 0, max: 100, step: 1 },
] as const;

export type FilterUniforms = {
  resolution: readonly [number, number];
  exposure: number;
  brightness: number;
  contrast: number;
  temperature: number;
  tint: number;
  saturation: number;
  fade: number;
  vignette: number;
  grain: number;
};

export const exposureToShaderValue = (value: number): number =>
  Math.pow(2, value);

export function areImageAdjustmentsEqual(
  left: ImageAdjustments,
  right: ImageAdjustments,
) {
  return Object.keys(left).every((key) => {
    const adjustment = key as keyof ImageAdjustments;
    return left[adjustment] === right[adjustment];
  });
}

export function resetFilterTool(
  adjustments: ImageAdjustments,
  tool: FilterTool,
) {
  return { ...adjustments, [tool]: 0 };
}

export function applyPresetIntensity(
  adjustments: ImageAdjustments,
  intensity: number,
) {
  const defaults = createDefaultImageAdjustments();
  const clamped = Math.min(1, Math.max(0, intensity));

  return Object.fromEntries(
    Object.keys(defaults).map((key) => {
      const adjustment = key as keyof ImageAdjustments;
      return [
        adjustment,
        defaults[adjustment] +
          (adjustments[adjustment] - defaults[adjustment]) * clamped,
      ];
    }),
  ) as ImageAdjustments;
}

export function toFilterUniforms(
  adjustments: ImageAdjustments,
  width: number,
  height: number,
): FilterUniforms {
  return {
    resolution: [width, height],
    exposure: exposureToShaderValue(adjustments.exposure),
    brightness: adjustments.brightness / 100,
    contrast: adjustments.contrast / 100,
    temperature: adjustments.temperature / 100,
    tint: adjustments.tint / 100,
    saturation: adjustments.saturation / 100,
    fade: adjustments.fade / 100,
    vignette: adjustments.vignette / 100,
    grain: adjustments.grain / 100,
  };
}
