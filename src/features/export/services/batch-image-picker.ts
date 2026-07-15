import type { BatchSourceImage } from '@/src/features/export/types/export-queue';
import * as ImagePicker from 'expo-image-picker';

export async function pickBatchSourceImages(): Promise<BatchSourceImage[]> {
  const result = await ImagePicker.launchImageLibraryAsync({
    allowsEditing: false,
    allowsMultipleSelection: true,
    mediaTypes: ['images'],
    orderedSelection: true,
    quality: 1,
    selectionLimit: 0,
  });

  if (result.canceled) return [];

  return result.assets.flatMap((asset, index) =>
    asset.width > 0 && asset.height > 0
      ? [
          {
            uri: asset.uri,
            width: asset.width,
            height: asset.height,
            filename: asset.fileName || `photo-${index + 1}.jpg`,
          },
        ]
      : [],
  );
}
