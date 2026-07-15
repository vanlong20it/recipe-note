import type { RecipeImage } from '@/src/features/recipes/recipe-types';
import { Directory, File, Paths } from 'expo-file-system';
import {
  ImageManipulator,
  SaveFormat,
} from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';

const imageDirectory = new Directory(Paths.document, 'recipe-images');
const thumbnailWidth = 640;

export async function pickRecipeImages(): Promise<RecipeImage[]> {
  const result = await ImagePicker.launchImageLibraryAsync({
    allowsMultipleSelection: true,
    mediaTypes: ['images'],
    orderedSelection: true,
    quality: 1,
  });

  if (result.canceled) return [];

  imageDirectory.create({ idempotent: true, intermediates: true });
  const images: RecipeImage[] = [];

  try {
    for (const asset of result.assets) {
      images.push(await persistImage(asset));
    }

    return images;
  } catch (error) {
    deleteRecipeImageFiles(images);
    throw error;
  }
}

export function deleteRecipeImageFiles(images: readonly RecipeImage[]) {
  for (const image of images) {
    for (const uri of new Set([image.uri, image.thumbnailUri])) {
      try {
        const file = new File(uri);
        if (file.exists) file.delete();
      } catch {
        // File cleanup is best-effort; SQLite remains the source of truth.
      }
    }
  }
}

async function persistImage(
  asset: ImagePicker.ImagePickerAsset
): Promise<RecipeImage> {
  const id = createImageId();
  const imageFile = new File(imageDirectory, `${id}.${getExtension(asset)}`);
  const thumbnailFile = new File(imageDirectory, `${id}-thumbnail.jpg`);

  try {
    new File(asset.uri).copy(imageFile);

    const context = ImageManipulator.manipulate(asset.uri);
    context.resize({ width: Math.min(asset.width, thumbnailWidth) });
    const renderedImage = await context.renderAsync();
    const thumbnail = await renderedImage.saveAsync({
      compress: 0.78,
      format: SaveFormat.JPEG,
    });
    new File(thumbnail.uri).move(thumbnailFile);

    return {
      id,
      uri: imageFile.uri,
      thumbnailUri: thumbnailFile.uri,
      width: asset.width,
      height: asset.height,
      sortOrder: 0,
      createdAt: Date.now(),
    };
  } catch (error) {
    deleteRecipeImageFiles([
      {
        id,
        uri: imageFile.uri,
        thumbnailUri: thumbnailFile.uri,
        width: asset.width,
        height: asset.height,
        sortOrder: 0,
        createdAt: Date.now(),
      },
    ]);
    throw error;
  }
}

function createImageId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

function getExtension(asset: ImagePicker.ImagePickerAsset) {
  const extension = asset.fileName?.split('.').at(-1)?.toLowerCase();
  return extension && /^[a-z0-9]{2,5}$/.test(extension) ? extension : 'jpg';
}
