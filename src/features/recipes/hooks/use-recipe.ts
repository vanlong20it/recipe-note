import { getRecipeById } from '@/src/features/recipes/data/recipe-repository';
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
  };
}
