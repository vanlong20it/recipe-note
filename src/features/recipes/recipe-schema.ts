import { z } from 'zod';
import {
  PICTURE_CONTROL_VALUES,
  WHITE_BALANCE_VALUES,
} from '@/src/features/recipes/settings/nikon-profile';

const quarterStep = (minimum: number, maximum: number) =>
  z.number().min(minimum).max(maximum).multipleOf(0.25);

const halfStep = (minimum: number, maximum: number) =>
  z.number().min(minimum).max(maximum).multipleOf(0.5);

const exposureEv = z
  .number({ error: 'Enter an EV value.' })
  .min(-3, 'Use a value from −3 to +3 EV.')
  .max(3, 'Use a value from −3 to +3 EV.')
  .refine(
    (value) => [0, 3, 7].includes(Math.round((Math.abs(value) % 1) * 10)),
    'Use Nikon 1/3 EV steps: .0, .3, or .7.'
  );

export const nikonSettingsSchema = z
  .object({
    pictureControl: z.enum(PICTURE_CONTROL_VALUES),
    quickSharp: quarterStep(-2, 2),
    sharpening: quarterStep(-3, 9),
    midRangeSharpening: quarterStep(-5, 5),
    clarity: quarterStep(-5, 5),
    contrast: quarterStep(-3, 3),
    brightness: quarterStep(-1, 1),
    saturation: quarterStep(-3, 3),
    hue: quarterStep(-3, 3),
    whiteBalance: z.enum(WHITE_BALANCE_VALUES),
    colorTemperature: z.number().int().min(2500).max(10000).nullable(),
    presetSlot: z.number().int().min(1).max(6).nullable(),
    wbAmberBlue: halfStep(-6, 6),
    wbGreenMagenta: halfStep(-6, 6),
    exposureCompensationFrom: exposureEv,
    exposureCompensationTo: exposureEv,
  })
  .superRefine((settings, context) => {
    if (
      settings.whiteBalance === 'choose-temperature' &&
      settings.colorTemperature === null
    ) {
      context.addIssue({
        code: 'custom',
        path: ['colorTemperature'],
        message: 'Enter a value from 2500 to 10000 K.',
      });
    }

    if (
      settings.whiteBalance === 'preset-manual' &&
      settings.presetSlot === null
    ) {
      context.addIssue({
        code: 'custom',
        path: ['presetSlot'],
        message: 'Choose a preset slot.',
      });
    }

    if (
      settings.exposureCompensationFrom >
      settings.exposureCompensationTo
    ) {
      context.addIssue({
        code: 'custom',
        path: ['exposureCompensationTo'],
        message: 'To EV must be greater than or equal to From EV.',
      });
    }
  });

export const createRecipeSchema = z.object({
  cameraModelId: z.string().min(1, 'Choose a camera model.'),
  name: z
    .string()
    .trim()
    .min(1, 'Enter a recipe name.')
    .max(80, 'Use 80 characters or fewer.'),
  description: z
    .string()
    .trim()
    .max(500, 'Use 500 characters or fewer.'),
  collectionIds: z.array(z.string()),
  settings: nikonSettingsSchema,
});

export type CreateRecipeValues = z.infer<typeof createRecipeSchema>;
