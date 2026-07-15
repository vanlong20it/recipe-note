import { defaultCollectionSeeds } from '@/src/database/default-collection-seeds';
import { defaultRecipeSeeds } from '@/src/database/default-recipe-seeds';
import { defaultRecipeImageSeeds } from '@/src/database/default-recipe-image-seeds';
import { nikonSettingsSchema } from '@/src/features/recipes/recipe-schema';
import { expect, it } from '@jest/globals';

it('contains valid, uniquely identified Serban JPG presets', () => {
  expect(defaultRecipeSeeds).toHaveLength(30);
  expect(new Set(defaultRecipeSeeds.map((recipe) => recipe.id)).size).toBe(30);

  for (const recipe of defaultRecipeSeeds) {
    expect(nikonSettingsSchema.safeParse(recipe.settings).success).toBe(true);
  }

  const recipeIds = new Set(defaultRecipeSeeds.map((recipe) => recipe.id));
  expect(defaultRecipeImageSeeds).toHaveLength(60);
  expect(
    defaultRecipeImageSeeds.every((image) => recipeIds.has(image.recipeId))
  ).toBe(true);
  expect(
    defaultCollectionSeeds.every((collection) =>
      collection.recipeIds.every((recipeId) => recipeIds.has(recipeId))
    )
  ).toBe(true);
});
