import {
  createRecipeSchema,
  nikonSettingsSchema,
} from '@/src/features/recipes/recipe-schema';
import { defaultNikonSettings } from '@/src/features/recipes/settings/nikon-profile';
import { expect, it } from '@jest/globals';

it('accepts the Nikon defaults', () => {
  expect(
    createRecipeSchema.safeParse({
      cameraModelId: 'nikon-z8',
      name: 'Soft Portrait',
      description: '',
      collectionIds: [],
      settings: defaultNikonSettings,
    }).success
  ).toBe(true);
});

it('accepts Custom Picture Control without editable profile settings', () => {
  expect(
    nikonSettingsSchema.safeParse({
      ...defaultNikonSettings,
      pictureControl: 'custom',
    }).success
  ).toBe(true);
});

it('requires Kelvin for choose color temperature', () => {
  const result = nikonSettingsSchema.safeParse({
    ...defaultNikonSettings,
    whiteBalance: 'choose-temperature',
  });

  expect(result.success).toBe(false);
});

it('rejects Picture Control values outside Nikon quarter steps', () => {
  expect(
    nikonSettingsSchema.safeParse({
      ...defaultNikonSettings,
      contrast: 0.1,
    }).success
  ).toBe(false);
});

it('accepts quarter steps for WB fine-tune', () => {
  expect(
    nikonSettingsSchema.safeParse({
      ...defaultNikonSettings,
      wbAmberBlue: 0.5,
      wbGreenMagenta: -1.5,
    }).success
  ).toBe(true);

  expect(
    nikonSettingsSchema.safeParse({
      ...defaultNikonSettings,
      wbAmberBlue: 0.25,
      wbGreenMagenta: -0.25,
    }).success
  ).toBe(true);
});

it('validates the Nikon exposure compensation range', () => {
  expect(
    nikonSettingsSchema.safeParse({
      ...defaultNikonSettings,
      exposureCompensationFrom: -0.7,
      exposureCompensationTo: 1.3,
    }).success
  ).toBe(true);

  expect(
    nikonSettingsSchema.safeParse({
      ...defaultNikonSettings,
      exposureCompensationFrom: 1,
      exposureCompensationTo: 0.7,
    }).success
  ).toBe(false);

  expect(
    nikonSettingsSchema.safeParse({
      ...defaultNikonSettings,
      exposureCompensationTo: 3.3,
    }).success
  ).toBe(false);
});
