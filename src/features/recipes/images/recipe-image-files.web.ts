import type { RecipeImage } from '@/src/features/recipes/recipe-types';

export async function pickRecipeImages(): Promise<RecipeImage[]> {
  throw new Error('Recipe photos are available on Android.');
}

export function deleteRecipeImageFiles(_images: readonly RecipeImage[]) {}
