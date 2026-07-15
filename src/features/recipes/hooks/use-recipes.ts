import { listRecipes } from '@/src/features/recipes/data/recipe-repository';
import type { RecipeSummary } from '@/src/features/recipes/recipe-types';
import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';

export function useRecipes() {
  const db = useSQLiteContext();
  const [recipes, setRecipes] = useState<RecipeSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string>();

  const refresh = useCallback(async () => {
    setError(undefined);

    try {
      setRecipes(await listRecipes(db));
    } catch {
      setError('Could not load your recipes.');
    } finally {
      setIsLoading(false);
    }
  }, [db]);

  useFocusEffect(
    useCallback(() => {
      void refresh();
    }, [refresh])
  );

  return { recipes, isLoading, error, refresh };
}
