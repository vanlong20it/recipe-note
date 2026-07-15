export const PICTURE_CONTROL_VALUES = [
  'auto',
  'standard',
  'neutral',
  'vivid',
  'monochrome',
  'flat-monochrome',
  'deep-tone-monochrome',
  'portrait',
  'rich-tone-portrait',
  'landscape',
  'flat',
  'custom',
] as const;

export type PictureControl = (typeof PICTURE_CONTROL_VALUES)[number];

const pictureControlLabels: Record<PictureControl, string> = {
  auto: 'Auto',
  standard: 'Standard',
  neutral: 'Neutral',
  vivid: 'Vivid',
  monochrome: 'Monochrome',
  'flat-monochrome': 'Flat Monochrome',
  'deep-tone-monochrome': 'Deep Tone Monochrome',
  portrait: 'Portrait',
  'rich-tone-portrait': 'Rich Tone Portrait',
  landscape: 'Landscape',
  flat: 'Flat',
  custom: 'Custom / Cloud',
};

export const pictureControlOptions = PICTURE_CONTROL_VALUES.map((value) => ({
  value,
  label: pictureControlLabels[value],
}));

export const WHITE_BALANCE_VALUES = [
  'auto-keep-white',
  'auto-keep-atmosphere',
  'auto-keep-warm',
  'natural-light-auto',
  'direct-sunlight',
  'cloudy',
  'shade',
  'incandescent',
  'cool-white-fluorescent',
  'day-white-fluorescent',
  'daylight-fluorescent',
  'flash',
  'choose-temperature',
  'preset-manual',
] as const;

export type WhiteBalance = (typeof WHITE_BALANCE_VALUES)[number];

const whiteBalanceLabels: Record<WhiteBalance, string> = {
  'auto-keep-white': 'Auto · Keep white',
  'auto-keep-atmosphere': 'Auto · Keep atmosphere',
  'auto-keep-warm': 'Auto · Keep warm colors',
  'natural-light-auto': 'Natural light auto',
  'direct-sunlight': 'Direct sunlight',
  cloudy: 'Cloudy',
  shade: 'Shade',
  incandescent: 'Incandescent',
  'cool-white-fluorescent': 'Cool-white fluorescent',
  'day-white-fluorescent': 'Day-white fluorescent',
  'daylight-fluorescent': 'Daylight fluorescent',
  flash: 'Flash',
  'choose-temperature': 'Choose color temperature',
  'preset-manual': 'Preset manual',
};

export const whiteBalanceOptions = WHITE_BALANCE_VALUES.map((value) => ({
  value,
  label: whiteBalanceLabels[value],
}));

export const presetSlotOptions = [1, 2, 3, 4, 5, 6].map((value) => ({
  value: String(value),
  label: `d-${value}`,
}));

export const ACTIVE_D_LIGHTING_VALUES = [
  'off',
  'low',
  'normal',
  'high',
  'extra-high',
  'auto',
] as const;

export const activeDLightingOptions = ACTIVE_D_LIGHTING_VALUES.map((value) => ({
  value,
  label: value === 'extra-high'
    ? 'Extra high'
    : value.charAt(0).toUpperCase() + value.slice(1),
}));

export const HIGH_ISO_NR_VALUES = ['off', 'low', 'normal', 'high'] as const;

export const highIsoNoiseReductionOptions = HIGH_ISO_NR_VALUES.map((value) => ({
  value,
  label: value.charAt(0).toUpperCase() + value.slice(1),
}));

export const GRAIN_SIZE_VALUES = ['small', 'medium', 'large'] as const;

export const grainSizeOptions = GRAIN_SIZE_VALUES.map((value) => ({
  value,
  label: value.charAt(0).toUpperCase() + value.slice(1),
}));

export const grainStrengthOptions = [0, 1, 2, 3].map((value) => ({
  value: String(value),
  label: String(value),
}));

const EXPEED_7_CAMERA_MODEL_IDS = new Set([
  'nikon-zf',
  'nikon-z5ii',
  'nikon-z6iii',
  'nikon-z8',
  'nikon-z9',
  'nikon-z50ii',
  'nikon-zr',
]);

export const exposureCompensationOptions = Array.from(
  { length: 19 },
  (_, index) => {
    const ev = Number(((index - 9) / 3).toFixed(1));

    return {
      value: String(ev),
      label: `${ev > 0 ? '+' : ''}${ev} EV`,
    };
  }
);

export const defaultNikonSettings = {
  pictureControl: 'standard' as PictureControl,
  quickSharp: 0,
  sharpening: 3,
  midRangeSharpening: 2,
  clarity: 1,
  contrast: 0,
  brightness: 0,
  saturation: 0,
  hue: 0,
  whiteBalance: 'auto-keep-atmosphere' as WhiteBalance,
  colorTemperature: null,
  presetSlot: null,
  wbAmberBlue: 0,
  wbGreenMagenta: 0,
  exposureCompensationFrom: 0,
  exposureCompensationTo: 0,
  activeDLighting: null,
  highIsoNoiseReduction: null,
  grainStrength: null,
  grainSize: 'small' as (typeof GRAIN_SIZE_VALUES)[number],
  autoIsoMaximum: null,
};

export function supportsExpeed7RecipeSettings(cameraModelId: string) {
  return EXPEED_7_CAMERA_MODEL_IDS.has(cameraModelId);
}

export function getPictureControlLabel(value: string | null) {
  if (!value) return 'Not set';

  return pictureControlOptions.find((option) => option.value === value)?.label ?? value;
}

export function getWhiteBalanceLabel(value: string | null) {
  if (!value) return 'Not set';

  return whiteBalanceOptions.find((option) => option.value === value)?.label ?? value;
}
