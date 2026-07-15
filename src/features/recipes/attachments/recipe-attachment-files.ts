import type { RecipeAttachment } from '@/src/features/recipes/recipe-types';
import * as DocumentPicker from 'expo-document-picker';
import { Directory, File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

const attachmentDirectory = new Directory(Paths.document, 'recipe-files');

export async function pickRecipeAttachments(): Promise<RecipeAttachment[]> {
  const result = await DocumentPicker.getDocumentAsync({
    copyToCacheDirectory: true,
    multiple: true,
    type: '*/*',
  });

  if (result.canceled) return [];

  attachmentDirectory.create({ idempotent: true, intermediates: true });
  const attachments: RecipeAttachment[] = [];

  try {
    for (const asset of result.assets) {
      attachments.push(persistAttachment(asset));
    }

    return attachments;
  } catch (error) {
    deleteRecipeAttachmentFiles(attachments);
    throw error;
  }
}

export function deleteRecipeAttachmentFiles(
  attachments: readonly RecipeAttachment[]
) {
  for (const attachment of attachments) {
    try {
      const file = new File(attachment.uri);
      const directory = file.parentDirectory;
      if (directory.exists) directory.delete();
    } catch {
      // Cleanup is best-effort; SQLite remains the source of truth.
    }
  }
}

export async function shareRecipeAttachment(attachment: RecipeAttachment) {
  if (!(await Sharing.isAvailableAsync())) {
    throw new Error('File sharing is not available on this device.');
  }

  await Sharing.shareAsync(attachment.uri, {
    dialogTitle: `Save or share ${attachment.name}`,
    mimeType: attachment.mimeType ?? 'application/octet-stream',
  });
}

function persistAttachment(
  asset: DocumentPicker.DocumentPickerAsset
): RecipeAttachment {
  const id = createAttachmentId();
  const itemDirectory = new Directory(attachmentDirectory, id);
  const destination = new File(itemDirectory, safeStorageName(asset.name));

  try {
    itemDirectory.create({ idempotent: true, intermediates: true });
    new File(asset.uri).copy(destination);
  } catch (error) {
    if (itemDirectory.exists) itemDirectory.delete();
    throw error;
  }

  return {
    id,
    name: asset.name,
    uri: destination.uri,
    mimeType: asset.mimeType ?? null,
    size: asset.size ?? null,
    sortOrder: 0,
    createdAt: Date.now(),
  };
}

function createAttachmentId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

function safeStorageName(name: string) {
  const cleaned = name.replace(/[/\\?%*:|"<>]/g, '_').trim();
  return (cleaned || 'file').slice(-120);
}
