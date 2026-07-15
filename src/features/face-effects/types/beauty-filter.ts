import type { FaceLandmarkerResult } from '@/src/features/face-effects/types/face-landmarks';

export type BeautyAdjustments = {
  smooth: number;
  brighten: number;
  pink: number;
  warmth: number;
  glow: number;
};

export type BeautyTool = keyof BeautyAdjustments;

export type BeautyPreset = {
  id: string;
  name: string;
  adjustments: BeautyAdjustments;
};

export type BeautyRenderState = {
  adjustments: BeautyAdjustments;
  landmarks: FaceLandmarkerResult;
};

export const BEAUTY_TOOLS: ReadonlyArray<{
  key: BeautyTool;
  label: string;
  min: number;
  max: number;
}> = [
  { key: 'smooth', label: 'Smooth', min: 0, max: 100 },
  { key: 'brighten', label: 'Brighten', min: 0, max: 50 },
  { key: 'pink', label: 'Pink', min: 0, max: 30 },
  { key: 'warmth', label: 'Warmth', min: -30, max: 30 },
  { key: 'glow', label: 'Glow', min: 0, max: 30 },
];

export function createDefaultBeautyAdjustments(): BeautyAdjustments {
  return { smooth: 0, brighten: 0, pink: 0, warmth: 0, glow: 0 };
}

export function clampBeautyAdjustments(
  adjustments: BeautyAdjustments,
): BeautyAdjustments {
  return BEAUTY_TOOLS.reduce<BeautyAdjustments>((result, tool) => {
    result[tool.key] = Math.min(
      tool.max,
      Math.max(tool.min, adjustments[tool.key]),
    );
    return result;
  }, createDefaultBeautyAdjustments());
}

export const BEAUTY_PRESETS: readonly BeautyPreset[] = [
  {
    id: 'soft-cream',
    name: 'Soft Cream',
    adjustments: { smooth: 28, brighten: 7, pink: 3, warmth: 2, glow: 4 },
  },
  {
    id: 'rosy-studio',
    name: 'Rosy Studio',
    adjustments: { smooth: 32, brighten: 8, pink: 12, warmth: 1, glow: 7 },
  },
  {
    id: 'clean-white',
    name: 'Clean White',
    adjustments: { smooth: 24, brighten: 14, pink: 2, warmth: -5, glow: 3 },
  },
  {
    id: 'warm-peach',
    name: 'Warm Peach',
    adjustments: { smooth: 30, brighten: 6, pink: 7, warmth: 10, glow: 5 },
  },
  {
    id: 'cool-pink',
    name: 'Cool Pink',
    adjustments: { smooth: 26, brighten: 9, pink: 10, warmth: -8, glow: 5 },
  },
  {
    id: 'retro-flash',
    name: 'Retro Flash',
    adjustments: { smooth: 18, brighten: 12, pink: 6, warmth: -2, glow: 12 },
  },
] as const;
