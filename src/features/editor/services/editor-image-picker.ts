import type { EditorSourceImage } from '@/src/features/editor/types/editor-document';
import * as ImagePicker from 'expo-image-picker';

export async function pickEditorSourceImage(): Promise<EditorSourceImage | null> {
  const result = await ImagePicker.launchImageLibraryAsync({
    allowsEditing: false,
    mediaTypes: ['images'],
    quality: 1,
  });

  if (result.canceled) return null;

  const [asset] = result.assets;
  if (!asset || asset.width <= 0 || asset.height <= 0) {
    throw new Error('This image does not contain valid dimensions.');
  }

  return {
    uri: asset.uri,
    width: asset.width,
    height: asset.height,
  };
}
