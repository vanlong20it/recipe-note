import type { PhotoboothPhoto } from '@/src/features/photobooth/types/photobooth';
import { Directory, File, Paths } from 'expo-file-system';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import type { PhotoFile } from 'react-native-vision-camera';
import * as ImagePicker from 'expo-image-picker';

export function createPhotoboothSessionId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export async function persistCapturedPhoto(
  sessionId: string,
  photo: PhotoFile,
): Promise<PhotoboothPhoto> {
  const id = createPhotoboothSessionId();
  const session = new Directory(Paths.document, 'photobooth', 'sessions', sessionId);
  const originals = new Directory(session, 'originals');
  const previews = new Directory(session, 'previews');
  originals.create({ idempotent: true, intermediates: true });
  previews.create({ idempotent: true, intermediates: true });

  const sourceUri = photo.path.startsWith('file://')
    ? photo.path
    : `file://${photo.path}`;
  const original = new File(originals, `${id}.jpg`);
  const thumbnail = new File(previews, `${id}.jpg`);
  new File(sourceUri).copy(original);

  try {
    const context = ImageManipulator.manipulate(original.uri);
    context.resize({ width: Math.min(photo.width, 640) });
    const rendered = await context.renderAsync();
    try {
      const result = await rendered.saveAsync({
        compress: 0.78,
        format: SaveFormat.JPEG,
      });
      new File(result.uri).move(thumbnail);
    } finally {
      rendered.release();
      context.release();
    }
  } catch (error) {
    if (original.exists) original.delete();
    throw error;
  }

  return {
    id,
    uri: original.uri,
    thumbnailUri: thumbnail.uri,
    width: photo.width,
    height: photo.height,
    isMirrored: photo.isMirrored,
  };
}

export function deletePhotoboothPhoto(photo: PhotoboothPhoto) {
  for (const uri of [photo.uri, photo.thumbnailUri]) {
    const file = new File(uri);
    if (file.exists) file.delete();
  }
}

export async function pickPhotoboothPhoto(
  sessionId: string,
): Promise<PhotoboothPhoto | null> {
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

  const id = createPhotoboothSessionId();
  const session = new Directory(Paths.document, 'photobooth', 'sessions', sessionId);
  const originals = new Directory(session, 'originals');
  const previews = new Directory(session, 'previews');
  originals.create({ idempotent: true, intermediates: true });
  previews.create({ idempotent: true, intermediates: true });
  const original = new File(originals, `${id}.jpg`);
  const thumbnail = new File(previews, `${id}.jpg`);

  try {
    new File(asset.uri).copy(original);
    const context = ImageManipulator.manipulate(asset.uri);
    context.resize({ width: Math.min(asset.width, 640) });
    const rendered = await context.renderAsync();
    try {
      const preview = await rendered.saveAsync({ compress: 0.78, format: SaveFormat.JPEG });
      new File(preview.uri).move(thumbnail);
    } finally {
      rendered.release();
      context.release();
    }
  } catch (error) {
    if (original.exists) original.delete();
    if (thumbnail.exists) thumbnail.delete();
    throw error;
  }

  return {
    id,
    uri: original.uri,
    thumbnailUri: thumbnail.uri,
    width: asset.width,
    height: asset.height,
    isMirrored: false,
  };
}
