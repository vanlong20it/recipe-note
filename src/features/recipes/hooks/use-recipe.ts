import {
  deleteRecipe,
  getRecipeById,
} from '@/src/features/recipes/data/recipe-repository';
import { deleteRecipeAttachmentFiles } from '@/src/features/recipes/attachments/recipe-attachment-files';
import { deleteRecipeImageFiles } from '@/src/features/recipes/images/recipe-image-files';
import type { RecipeDetail } from '@/src/features/recipes/recipe-types';
import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';

export function useRecipe(id?: string) {
  const db = useSQLiteContext();
  const [recipe, setRecipe] = useState<RecipeDetail | null | undefined>(
    id ? undefined : null
  );
  const [error, setError] = useState<string>();

  const refresh = useCallback(async () => {
    if (!id) {
      setRecipe(null);
      return;
    }

    setError(undefined);

    try {
      setRecipe(await getRecipeById(db, id));
    } catch {
      setError('Could not load this recipe.');
    }
  }, [db, id]);

  const remove = useCallback(async () => {
    if (!id || !recipe) return;

    await deleteRecipe(db, id);
    deleteRecipeImageFiles(recipe.images);
    deleteRecipeAttachmentFiles(recipe.attachments);
    setRecipe(null);
  }, [db, id, recipe]);

  useFocusEffect(
    useCallback(() => {
      void refresh();
    }, [refresh])
  );

  return {
    recipe,
    isLoading: Boolean(id) && recipe === undefined && !error,
    error,
    refresh,
    remove,
  };
}
