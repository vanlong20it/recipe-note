export type SocialPlatform = 'instagram' | 'facebook';
export type SocialCropMode =
  | 'crop-to-fill'
  | 'fit-with-border'
  | 'keep-original';

export type SocialSafeArea = {
  top: number;
  bottom: number;
  left: number;
  right: number;
};

export type SocialExportPreset = {
  id: string;
  label: string;
  platform: SocialPlatform;
  width: number;
  height: number;
  aspectRatio: number;
  format: 'jpeg';
  quality: number;
  colorSpace: 'srgb';
  maxFileSize?: number;
  safeArea?: SocialSafeArea;
};

const facebookMaxFileSize = 15 * 1024 * 1024;

export const instagramPortraitPreset = {
  id: 'instagram-portrait',
  label: 'Portrait Feed',
  platform: 'instagram',
  width: 1080,
  height: 1440,
  aspectRatio: 3 / 4,
  format: 'jpeg',
  quality: 0.92,
  colorSpace: 'srgb',
} as const satisfies SocialExportPreset;

export const instagramSquarePreset = {
  id: 'instagram-square',
  label: 'Square Feed',
  platform: 'instagram',
  width: 1080,
  height: 1080,
  aspectRatio: 1,
  format: 'jpeg',
  quality: 0.92,
  colorSpace: 'srgb',
} as const satisfies SocialExportPreset;

export const instagramLandscapePreset = {
  id: 'instagram-landscape',
  label: 'Landscape Feed',
  platform: 'instagram',
  width: 1080,
  height: 566,
  aspectRatio: 1.91,
  format: 'jpeg',
  quality: 0.92,
  colorSpace: 'srgb',
} as const satisfies SocialExportPreset;

export const instagramStoryPreset = {
  id: 'instagram-story',
  label: 'Story / Reel',
  platform: 'instagram',
  width: 1080,
  height: 1920,
  aspectRatio: 9 / 16,
  format: 'jpeg',
  quality: 0.92,
  colorSpace: 'srgb',
  safeArea: { top: 250, bottom: 340, left: 60, right: 60 },
} as const satisfies SocialExportPreset;

export const facebookFeedPortraitPreset = {
  id: 'facebook-feed-portrait',
  label: 'Portrait Feed',
  platform: 'facebook',
  width: 1440,
  height: 1800,
  aspectRatio: 4 / 5,
  format: 'jpeg',
  quality: 0.9,
  colorSpace: 'srgb',
  maxFileSize: facebookMaxFileSize,
} as const satisfies SocialExportPreset;

export const facebookSquarePreset = {
  id: 'facebook-square',
  label: 'Square Feed',
  platform: 'facebook',
  width: 1080,
  height: 1080,
  aspectRatio: 1,
  format: 'jpeg',
  quality: 0.9,
  colorSpace: 'srgb',
  maxFileSize: facebookMaxFileSize,
} as const satisfies SocialExportPreset;

export const facebookStoryPreset = {
  id: 'facebook-story',
  label: 'Story',
  platform: 'facebook',
  width: 1080,
  height: 1920,
  aspectRatio: 9 / 16,
  format: 'jpeg',
  quality: 0.9,
  colorSpace: 'srgb',
  maxFileSize: facebookMaxFileSize,
} as const satisfies SocialExportPreset;

export const socialExportPresets = [
  instagramPortraitPreset,
  instagramSquarePreset,
  instagramLandscapePreset,
  instagramStoryPreset,
  facebookFeedPortraitPreset,
  facebookSquarePreset,
  facebookStoryPreset,
] as const;

export function getSocialPresets(platform: SocialPlatform) {
  return socialExportPresets.filter((preset) => preset.platform === platform);
}
