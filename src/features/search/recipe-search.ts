import type { RecipeSummary } from '@/src/features/recipes/recipe-types';
import {
  getPictureControlLabel,
  getWhiteBalanceLabel,
} from '@/src/features/recipes/settings/nikon-profile';

export function searchRecipes(recipes: RecipeSummary[], query: string) {
  const normalizedQuery = query.trim().toLocaleLowerCase();
  if (!normalizedQuery) return [];

  return recipes.filter((recipe) =>
    [
      recipe.name,
      recipe.description,
      recipe.cameraName,
      getPictureControlLabel(recipe.pictureControl),
      getWhiteBalanceLabel(recipe.whiteBalance),
    ]
      .join(' ')
      .toLocaleLowerCase()
      .includes(normalizedQuery)
  );
}
