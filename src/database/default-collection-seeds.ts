export type DefaultCollectionSeed = {
  readonly id: string;
  readonly name: string;
  readonly recipeIds: readonly string[];
};

export const defaultCollectionSeeds: readonly DefaultCollectionSeed[] = [
  {
    id: 'serbanjpg-color-negative',
    name: 'Color Negative',
    recipeIds: [
      'serbanjpg-agfacolor-s',
      'serbanjpg-fujicolor-s',
      'serbanjpg-kodacolor-s',
      'serbanjpg-pro-400h-std',
      'serbanjpg-pro-400h-plus',
      'serbanjpg-versa-negative',
      'serbanjpg-agfa-optima',
      'serbanjpg-agfa-ultra',
      'serbanjpg-agfa-xps-160',
      'serbanjpg-superia-premium-400',
    ],
  },
  {
    id: 'serbanjpg-chrome-slide',
    name: 'Chrome & Slide',
    recipeIds: [
      'serbanjpg-kinochrome-s',
      'serbanjpg-versa-positive',
      'serbanjpg-lux-chrome',
      'serbanjpg-agfa-rsx-ii',
      'serbanjpg-agfachrome-expired',
      'serbanjpg-modern-chrome-lo',
      'serbanjpg-modern-chrome-std',
      'serbanjpg-modern-chrome-hi',
      'serbanjpg-modern-kodachrome',
    ],
  },
  {
    id: 'serbanjpg-black-white',
    name: 'Black & White',
    recipeIds: [
      'serbanjpg-onipan-std',
      'serbanjpg-onipan-hc',
      'serbanjpg-onipan-hc-r',
      'serbanjpg-lux-bw-hc',
    ],
  },
  {
    id: 'serbanjpg-cinematic',
    name: 'Cinematic',
    recipeIds: [
      'serbanjpg-cinematic-film-250d',
      'serbanjpg-downshift',
      'serbanjpg-hawthorn',
      'serbanjpg-juniper',
      'serbanjpg-lux-brass',
    ],
  },
  {
    id: 'serbanjpg-retro-experimental',
    name: 'Retro & Experimental',
    recipeIds: [
      'serbanjpg-versa-retro',
      'serbanjpg-lux-eternal',
      'serbanjpg-agfachrome-expired',
      'serbanjpg-downshift',
      'serbanjpg-hawthorn',
      'serbanjpg-juniper',
      'serbanjpg-modern-kodachrome',
    ],
  },
];
