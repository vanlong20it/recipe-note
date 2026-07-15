import type { PhotoboothExportPresetId } from '@/src/features/photobooth/types/photobooth';

export const PHOTOBOOTH_EXPORT_PRESETS: ReadonlyArray<{
  id: PhotoboothExportPresetId;
  label: string;
}> = [
  { id: 'instagram-story', label: 'Story' },
  { id: 'instagram-feed', label: 'Feed portrait' },
  { id: 'square', label: 'Square' },
  { id: 'print', label: 'Print' },
  { id: 'original-layout', label: 'Original ratio' },
];

export function getPhotoboothExportDimensions(input: {
  presetId: PhotoboothExportPresetId;
  layoutAspectRatio: number;
  longEdge: number;
  printWidth: number;
  printHeight: number;
}) {
  if (input.presetId === 'instagram-story') return { width: 1080, height: 1920 };
  if (input.presetId === 'instagram-feed') return { width: 1080, height: 1440 };
  if (input.presetId === 'square') return { width: 1080, height: 1080 };
  if (input.presetId === 'print') {
    return { width: input.printWidth, height: input.printHeight };
  }

  return input.layoutAspectRatio >= 1
    ? {
        width: input.longEdge,
        height: Math.round(input.longEdge / input.layoutAspectRatio),
      }
    : {
        width: Math.round(input.longEdge * input.layoutAspectRatio),
        height: input.longEdge,
      };
}
