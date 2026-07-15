import type { EditorSourceImage } from '@/src/features/editor/types/editor-document';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

const previewLongestEdge = 1440;

export async function createEditorPreviewImage(
  source: EditorSourceImage,
): Promise<EditorSourceImage> {
  const longestEdge = Math.max(source.width, source.height);
  if (longestEdge <= 1600) return source;

  const scale = previewLongestEdge / longestEdge;
  const context = ImageManipulator.manipulate(source.uri);
  context.resize({
    width: Math.round(source.width * scale),
    height: Math.round(source.height * scale),
  });
  const image = await context.renderAsync();

  try {
    return await image.saveAsync({ format: SaveFormat.JPEG, compress: 0.9 });
  } finally {
    image.release();
    context.release();
  }
}
