import {
  createRecipe,
  updateRecipe,
} from '@/src/features/recipes/data/recipe-repository';
import type { CreateRecipeValues } from '@/src/features/recipes/recipe-schema';
import type {
  RecipeAttachment,
  RecipeImage,
} from '@/src/features/recipes/recipe-types';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback } from 'react';

export function useSaveRecipe(recipeId?: string) {
  const db = useSQLiteContext();

  return useCallback(
    (
      values: CreateRecipeValues,
      images: readonly RecipeImage[],
      attachments: readonly RecipeAttachment[]
    ) =>
      recipeId
        ? updateRecipe(db, recipeId, values, images, attachments)
        : createRecipe(db, values, images, attachments),
    [db, recipeId]
  );
}
