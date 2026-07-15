import type { RecipeSummary } from '@/src/features/recipes/recipe-types';

export type CollectionSummary = {
  id: string;
  name: string;
  recipeCount: number;
  updatedAt: number;
};

export type CollectionDetail = CollectionSummary & {
  recipes: RecipeSummary[];
};
