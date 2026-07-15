export type DefaultRecipeImageSeed = {
  readonly id: string;
  readonly recipeId: string;
  readonly assetModule: number;
  readonly sortOrder: number;
};

const pair = (
  recipeId: string,
  first: number,
  second: number
): readonly DefaultRecipeImageSeed[] => [
  { id: `${recipeId}-image-1`, recipeId, assetModule: first, sortOrder: 0 },
  { id: `${recipeId}-image-2`, recipeId, assetModule: second, sortOrder: 1 },
];

export const defaultRecipeImageSeeds: readonly DefaultRecipeImageSeed[] = [
  ...pair('serbanjpg-kinochrome-s', require('../../assets/presets/serbanjpg/sample-images/serbanjpg-kinochrome-s-1.jpg') as number, require('../../assets/presets/serbanjpg/sample-images/serbanjpg-kinochrome-s-2.jpg') as number),
  ...pair('serbanjpg-agfacolor-s', require('../../assets/presets/serbanjpg/sample-images/serbanjpg-agfacolor-s-1.jpg') as number, require('../../assets/presets/serbanjpg/sample-images/serbanjpg-agfacolor-s-2.jpg') as number),
  ...pair('serbanjpg-fujicolor-s', require('../../assets/presets/serbanjpg/sample-images/serbanjpg-fujicolor-s-1.jpg') as number, require('../../assets/presets/serbanjpg/sample-images/serbanjpg-fujicolor-s-2.jpg') as number),
  ...pair('serbanjpg-kodacolor-s', require('../../assets/presets/serbanjpg/sample-images/serbanjpg-kodacolor-s-1.jpg') as number, require('../../assets/presets/serbanjpg/sample-images/serbanjpg-kodacolor-s-2.jpg') as number),
  ...pair('serbanjpg-onipan-std', require('../../assets/presets/serbanjpg/sample-images/serbanjpg-onipan-std-1.jpg') as number, require('../../assets/presets/serbanjpg/sample-images/serbanjpg-onipan-std-2.jpg') as number),
  ...pair('serbanjpg-onipan-hc', require('../../assets/presets/serbanjpg/sample-images/serbanjpg-onipan-hc-1.jpg') as number, require('../../assets/presets/serbanjpg/sample-images/serbanjpg-onipan-hc-2.jpg') as number),
  ...pair('serbanjpg-onipan-hc-r', require('../../assets/presets/serbanjpg/sample-images/serbanjpg-onipan-hc-r-1.jpg') as number, require('../../assets/presets/serbanjpg/sample-images/serbanjpg-onipan-hc-r-2.jpg') as number),
  ...pair('serbanjpg-pro-400h-std', require('../../assets/presets/serbanjpg/sample-images/serbanjpg-pro-400h-std-1.jpg') as number, require('../../assets/presets/serbanjpg/sample-images/serbanjpg-pro-400h-std-2.jpg') as number),
  ...pair('serbanjpg-pro-400h-plus', require('../../assets/presets/serbanjpg/sample-images/serbanjpg-pro-400h-plus-1.jpg') as number, require('../../assets/presets/serbanjpg/sample-images/serbanjpg-pro-400h-plus-2.jpg') as number),
  ...pair('serbanjpg-hawthorn', require('../../assets/presets/serbanjpg/sample-images/serbanjpg-hawthorn-1.jpg') as number, require('../../assets/presets/serbanjpg/sample-images/serbanjpg-hawthorn-2.jpg') as number),
  ...pair('serbanjpg-juniper', require('../../assets/presets/serbanjpg/sample-images/serbanjpg-juniper-1.jpg') as number, require('../../assets/presets/serbanjpg/sample-images/serbanjpg-juniper-2.jpg') as number),
  ...pair('serbanjpg-versa-positive', require('../../assets/presets/serbanjpg/sample-images/serbanjpg-versa-positive-1.jpg') as number, require('../../assets/presets/serbanjpg/sample-images/serbanjpg-versa-positive-2.jpg') as number),
  ...pair('serbanjpg-versa-negative', require('../../assets/presets/serbanjpg/sample-images/serbanjpg-versa-negative-1.jpg') as number, require('../../assets/presets/serbanjpg/sample-images/serbanjpg-versa-negative-2.jpg') as number),
  ...pair('serbanjpg-versa-retro', require('../../assets/presets/serbanjpg/sample-images/serbanjpg-versa-retro-1.jpg') as number, require('../../assets/presets/serbanjpg/sample-images/serbanjpg-versa-retro-2.jpg') as number),
  ...pair('serbanjpg-downshift', require('../../assets/presets/serbanjpg/sample-images/serbanjpg-downshift-1.jpg') as number, require('../../assets/presets/serbanjpg/sample-images/serbanjpg-downshift-2.jpg') as number),
  ...pair('serbanjpg-lux-chrome', require('../../assets/presets/serbanjpg/sample-images/serbanjpg-lux-chrome-1.jpg') as number, require('../../assets/presets/serbanjpg/sample-images/serbanjpg-lux-chrome-2.jpg') as number),
  ...pair('serbanjpg-lux-brass', require('../../assets/presets/serbanjpg/sample-images/serbanjpg-lux-brass-1.jpg') as number, require('../../assets/presets/serbanjpg/sample-images/serbanjpg-lux-brass-2.jpg') as number),
  ...pair('serbanjpg-lux-eternal', require('../../assets/presets/serbanjpg/sample-images/serbanjpg-lux-eternal-1.jpg') as number, require('../../assets/presets/serbanjpg/sample-images/serbanjpg-lux-eternal-2.jpg') as number),
  ...pair('serbanjpg-lux-bw-hc', require('../../assets/presets/serbanjpg/sample-images/serbanjpg-lux-bw-hc-1.jpg') as number, require('../../assets/presets/serbanjpg/sample-images/serbanjpg-lux-bw-hc-2.jpg') as number),
  ...pair('serbanjpg-agfa-optima', require('../../assets/presets/serbanjpg/sample-images/serbanjpg-agfa-optima-1.jpg') as number, require('../../assets/presets/serbanjpg/sample-images/serbanjpg-agfa-optima-2.jpg') as number),
  ...pair('serbanjpg-agfa-rsx-ii', require('../../assets/presets/serbanjpg/sample-images/serbanjpg-agfa-rsx-ii-1.jpg') as number, require('../../assets/presets/serbanjpg/sample-images/serbanjpg-agfa-rsx-ii-2.jpg') as number),
  ...pair('serbanjpg-agfa-ultra', require('../../assets/presets/serbanjpg/sample-images/serbanjpg-agfa-ultra-1.jpg') as number, require('../../assets/presets/serbanjpg/sample-images/serbanjpg-agfa-ultra-2.jpg') as number),
  ...pair('serbanjpg-agfa-xps-160', require('../../assets/presets/serbanjpg/sample-images/serbanjpg-agfa-xps-160-1.jpg') as number, require('../../assets/presets/serbanjpg/sample-images/serbanjpg-agfa-xps-160-2.jpg') as number),
  ...pair('serbanjpg-agfachrome-expired', require('../../assets/presets/serbanjpg/sample-images/serbanjpg-agfachrome-expired-1.jpg') as number, require('../../assets/presets/serbanjpg/sample-images/serbanjpg-agfachrome-expired-2.jpg') as number),
  ...pair('serbanjpg-cinematic-film-250d', require('../../assets/presets/serbanjpg/sample-images/serbanjpg-cinematic-film-250d-1.jpg') as number, require('../../assets/presets/serbanjpg/sample-images/serbanjpg-cinematic-film-250d-2.jpg') as number),
  ...pair('serbanjpg-modern-chrome-lo', require('../../assets/presets/serbanjpg/sample-images/serbanjpg-modern-chrome-lo-1.jpg') as number, require('../../assets/presets/serbanjpg/sample-images/serbanjpg-modern-chrome-lo-2.jpg') as number),
  ...pair('serbanjpg-modern-chrome-std', require('../../assets/presets/serbanjpg/sample-images/serbanjpg-modern-chrome-std-1.jpg') as number, require('../../assets/presets/serbanjpg/sample-images/serbanjpg-modern-chrome-std-2.jpg') as number),
  ...pair('serbanjpg-modern-chrome-hi', require('../../assets/presets/serbanjpg/sample-images/serbanjpg-modern-chrome-hi-1.jpg') as number, require('../../assets/presets/serbanjpg/sample-images/serbanjpg-modern-chrome-hi-2.jpg') as number),
  ...pair('serbanjpg-modern-kodachrome', require('../../assets/presets/serbanjpg/sample-images/serbanjpg-modern-kodachrome-1.jpg') as number, require('../../assets/presets/serbanjpg/sample-images/serbanjpg-modern-kodachrome-2.jpg') as number),
  ...pair('serbanjpg-superia-premium-400', require('../../assets/presets/serbanjpg/sample-images/serbanjpg-superia-premium-400-1.jpg') as number, require('../../assets/presets/serbanjpg/sample-images/serbanjpg-superia-premium-400-2.jpg') as number),
];
