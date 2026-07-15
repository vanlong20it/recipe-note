import type { RecipeAttachment } from '@/src/features/recipes/recipe-types';

export async function pickRecipeAttachments(): Promise<RecipeAttachment[]> {
  throw new Error('Recipe files are available on Android.');
}

export function deleteRecipeAttachmentFiles(
  _attachments: readonly RecipeAttachment[]
) {}

export async function shareRecipeAttachment(_attachment: RecipeAttachment) {
  throw new Error('Recipe files are available on Android.');
}
