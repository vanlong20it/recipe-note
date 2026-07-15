import type { CreateRecipeValues } from '@/src/features/recipes/recipe-schema';
import { defaultNikonSettings } from '@/src/features/recipes/settings/nikon-profile';

type NikonSettings = CreateRecipeValues['settings'];

export type DefaultRecipeSeed = {
  readonly id: string;
  readonly name: string;
  readonly sourceUrl: string;
  readonly publishedAt: number;
  readonly attachmentName: string;
  readonly assetModule: number;
  readonly settings: NikonSettings;
};

const customSettings = (
  overrides: Partial<NikonSettings> = {}
): NikonSettings => ({
  ...defaultNikonSettings,
  pictureControl: 'custom',
  ...overrides,
});

const seed = (
  id: string,
  name: string,
  attachmentName: string,
  assetModule: number,
  sourceSlug: string,
  publishedAt: string,
  settings: NikonSettings
): DefaultRecipeSeed => ({
  id: `serbanjpg-${id}`,
  name,
  attachmentName,
  assetModule,
  sourceUrl: `https://www.serbanjpg.com/${sourceSlug}/`,
  publishedAt: Date.parse(publishedAt),
  settings,
});

const signatureSettings = customSettings({
  whiteBalance: 'natural-light-auto',
  wbAmberBlue: 0.5,
  wbGreenMagenta: 0.25,
  activeDLighting: 'low',
  exposureCompensationFrom: -0.3,
  exposureCompensationTo: 0,
  grainStrength: 1,
});

const modernChromeSettings = customSettings({
  whiteBalance: 'natural-light-auto',
  wbAmberBlue: 1.5,
  wbGreenMagenta: 0.25,
  activeDLighting: 'off',
  exposureCompensationFrom: -0.3,
  exposureCompensationTo: 0.7,
});

export const defaultRecipeSeeds: readonly DefaultRecipeSeed[] = [
  seed(
    'kinochrome-s',
    'Kinochrome S',
    'Kinochrome-S.NP3',
    require('../../assets/presets/serbanjpg/Kinochrome-S.np3') as number,
    'kinochrome-s-nikon-recipe',
    '2026-07-04T00:00:00Z',
    customSettings({
      ...signatureSettings,
      activeDLighting: 'off',
      grainStrength: 2,
    })
  ),
  seed(
    'agfacolor-s',
    'Agfacolor S',
    'Agfacolor-S.NP3',
    require('../../assets/presets/serbanjpg/Agfacolor-S.np3') as number,
    'agfacolor-s-nikon-recipe',
    '2026-06-13T00:00:00Z',
    customSettings({ ...signatureSettings, whiteBalance: 'cloudy' })
  ),
  seed(
    'fujicolor-s',
    'Fujicolor S',
    'Fujicolor-S.NP3',
    require('../../assets/presets/serbanjpg/Fujicolor-S.np3') as number,
    'fujicolor-s-nikon-recipe',
    '2026-05-29T00:00:00Z',
    signatureSettings
  ),
  seed(
    'kodacolor-s',
    'Kodacolor S',
    'Kodacolor-S.NP3',
    require('../../assets/presets/serbanjpg/Kodacolor-S.np3') as number,
    'kodacolor-s-signature-nikon-recipe',
    '2026-05-05T00:00:00Z',
    customSettings({ ...signatureSettings, whiteBalance: 'cloudy' })
  ),
  ...[
    ['onipan-std', 'Onipan Std', 'Onipan-Std.NP3', require('../../assets/presets/serbanjpg/Onipan-Std.np3') as number],
    ['onipan-hc', 'Onipan HC', 'Onipan-HC.NP3', require('../../assets/presets/serbanjpg/Onipan-HC.np3') as number],
    ['onipan-hc-r', 'Onipan HC R', 'Onipan-HC--R.NP3', require('../../assets/presets/serbanjpg/Onipan-HC--R.np3') as number],
  ].map(([id, name, attachmentName, assetModule]) =>
    seed(
      id as string,
      name as string,
      attachmentName as string,
      assetModule as number,
      'onipan-nikon-monochrome-recipe-set',
      '2026-02-21T00:00:00Z',
      customSettings({ activeDLighting: 'off' })
    )
  ),
  seed(
    'pro-400h-std',
    'Fujicolor PRO 400H Std',
    'PRO400H-Std.NP3',
    require('../../assets/presets/serbanjpg/PRO400H-Std.np3') as number,
    'fujicolor-pro-400h-nikon-recipe',
    '2025-11-12T00:00:00Z',
    customSettings({
      whiteBalance: 'natural-light-auto',
      wbAmberBlue: -0.5,
      wbGreenMagenta: 0.25,
      activeDLighting: 'off',
      exposureCompensationFrom: 0.3,
      exposureCompensationTo: 3,
      grainStrength: 2,
    })
  ),
  seed(
    'pro-400h-plus',
    'Fujicolor PRO 400H Plus',
    'PRO400H-Plus.NP3',
    require('../../assets/presets/serbanjpg/PRO400H-Plus.np3') as number,
    'fujicolor-pro-400h-nikon-recipe',
    '2025-11-12T00:00:00Z',
    customSettings({
      whiteBalance: 'natural-light-auto',
      wbAmberBlue: -0.5,
      wbGreenMagenta: 0.25,
      activeDLighting: 'off',
      exposureCompensationFrom: 0.3,
      exposureCompensationTo: 3,
    })
  ),
  ...[
    ['hawthorn', 'Hawthorn', 'Hawthorn.NP3', require('../../assets/presets/serbanjpg/Hawthorn.np3') as number],
    ['juniper', 'Juniper', 'Juniper.NP3', require('../../assets/presets/serbanjpg/Juniper.np3') as number],
  ].map(([id, name, attachmentName, assetModule]) =>
    seed(
      id as string,
      name as string,
      attachmentName as string,
      assetModule as number,
      'hawthorn-nikon-recipe',
      '2025-10-07T00:00:00Z',
      customSettings({
        whiteBalance: 'daylight-fluorescent',
        wbAmberBlue: -1.5,
        wbGreenMagenta: 0.25,
        activeDLighting: 'low',
        exposureCompensationFrom: -1,
        exposureCompensationTo: -0.3,
      })
    )
  ),
  ...[
    ['versa-positive', 'Versa 400 Positive Std', 'Versa-Positive-Std-1.NP3', require('../../assets/presets/serbanjpg/Versa-Positive-Std-1.np3') as number],
    ['versa-negative', 'Versa 400 Negative Std', 'Versa-Negative-Std-1.NP3', require('../../assets/presets/serbanjpg/Versa-Negative-Std-1.np3') as number],
    ['versa-retro', 'Versa 400 Retro Std', 'Versa-Retro-Std.NP3', require('../../assets/presets/serbanjpg/Versa-Retro-Std.np3') as number],
  ].map(([id, name, attachmentName, assetModule]) =>
    seed(
      id as string,
      name as string,
      attachmentName as string,
      assetModule as number,
      'versa-400-nikon-recipe-set',
      '2025-09-22T00:00:00Z',
      customSettings({ activeDLighting: 'auto' })
    )
  ),
  seed(
    'downshift',
    'Downshift',
    'Downshift.NP3',
    require('../../assets/presets/serbanjpg/Downshift.np3') as number,
    'downshift-nikon-recipe',
    '2025-08-18T00:00:00Z',
    customSettings({
      whiteBalance: 'natural-light-auto',
      wbAmberBlue: 2.5,
      activeDLighting: 'auto',
      exposureCompensationFrom: -0.7,
      exposureCompensationTo: 0.7,
    })
  ),
  ...[
    ['lux-chrome', 'LUX Chrome', 'LUX-Chrome.NP3', require('../../assets/presets/serbanjpg/LUX-Chrome.np3') as number],
    ['lux-brass', 'LUX Brass', 'LUX-Brass.NP3', require('../../assets/presets/serbanjpg/LUX-Brass.np3') as number],
    ['lux-eternal', 'LUX Eternal', 'LUX-Eternal.NP3', require('../../assets/presets/serbanjpg/LUX-Eternal.np3') as number],
    ['lux-bw-hc', 'LUX B&W HC', 'LUX-B-W-HC.NP3', require('../../assets/presets/serbanjpg/LUX-B-W-HC.np3') as number],
  ].map(([id, name, attachmentName, assetModule]) =>
    seed(
      id as string,
      name as string,
      attachmentName as string,
      assetModule as number,
      'lux-nikon-recipe-set',
      '2025-07-16T00:00:00Z',
      customSettings()
    )
  ),
  ...[
    ['agfa-optima', 'Agfa Optima', 'Agfa-Optima-4.NP3', require('../../assets/presets/serbanjpg/Agfa-Optima-4.np3') as number],
    ['agfa-rsx-ii', 'Agfa RSX II', 'Agfa-RSX-II-1.NP3', require('../../assets/presets/serbanjpg/Agfa-RSX-II-1.np3') as number],
    ['agfa-ultra', 'Agfa Ultra', 'Agfa-Ultra.NP3', require('../../assets/presets/serbanjpg/Agfa-Ultra.np3') as number],
    ['agfa-xps-160', 'Agfa XPS 160', 'Agfa-XPS-160-4.NP3', require('../../assets/presets/serbanjpg/Agfa-XPS-160-4.np3') as number],
    ['agfachrome-expired', 'Agfachrome Expired', 'Agfachrome-Expired.NP3', require('../../assets/presets/serbanjpg/Agfachrome-Expired.np3') as number],
  ].map(([id, name, attachmentName, assetModule]) =>
    seed(
      id as string,
      name as string,
      attachmentName as string,
      assetModule as number,
      'agfa-legacy-nikon-recipe-set',
      '2025-07-02T00:00:00Z',
      customSettings({ whiteBalance: 'natural-light-auto' })
    )
  ),
  seed(
    'cinematic-film-250d',
    'Cinematic Film 250D',
    'Cinematic-Film-250D-1.NP3',
    require('../../assets/presets/serbanjpg/Cinematic-Film-250D-1.np3') as number,
    'cinematic-film-250d-nikon-recipe',
    '2025-06-05T00:00:00Z',
    customSettings({
      whiteBalance: 'day-white-fluorescent',
      wbAmberBlue: 3,
      wbGreenMagenta: -0.75,
      activeDLighting: 'auto',
      exposureCompensationFrom: -0.3,
      exposureCompensationTo: 0.7,
    })
  ),
  ...[
    ['modern-chrome-lo', 'Modern Chrome Lo', 'Modern-Chrome-Lo.NP3', require('../../assets/presets/serbanjpg/Modern-Chrome-Lo.np3') as number],
    ['modern-chrome-std', 'Modern Chrome Std', 'Modern-Chrome-Std.NP3', require('../../assets/presets/serbanjpg/Modern-Chrome-Std.np3') as number],
    ['modern-chrome-hi', 'Modern Chrome Hi', 'Modern-Chrome-Hi.NP3', require('../../assets/presets/serbanjpg/Modern-Chrome-Hi.np3') as number],
  ].map(([id, name, attachmentName, assetModule]) =>
    seed(
      id as string,
      name as string,
      attachmentName as string,
      assetModule as number,
      'modern-chrome-nikon-recipe-set',
      '2025-05-16T00:00:00Z',
      modernChromeSettings
    )
  ),
  seed(
    'modern-kodachrome',
    'Modern Kodachrome',
    'Modern-Kodachrome.NP3',
    require('../../assets/presets/serbanjpg/Modern-Kodachrome.np3') as number,
    'modern-chrome-nikon-recipe-set',
    '2025-05-16T00:00:00Z',
    customSettings({
      ...modernChromeSettings,
      wbAmberBlue: 4,
      wbGreenMagenta: -0.25,
    })
  ),
  seed(
    'superia-premium-400',
    'Superia Premium 400',
    'Superia-Premium-400.NP3',
    require('../../assets/presets/serbanjpg/Superia-Premium-400.np3') as number,
    'superia-premium-400-nikon-recipe',
    '2025-05-03T00:00:00Z',
    customSettings({
      whiteBalance: 'auto-keep-atmosphere',
      wbAmberBlue: 1.5,
      wbGreenMagenta: 0.75,
      activeDLighting: 'off',
      exposureCompensationFrom: -0.7,
      exposureCompensationTo: 0.3,
    })
  ),
];
