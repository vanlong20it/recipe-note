import {
  createRecipe,
  deleteRecipe,
} from '@/src/features/recipes/data/recipe-repository';
import { expect, it, jest } from '@jest/globals';
import type { SQLiteDatabase } from 'expo-sqlite';
import { defaultNikonSettings } from '@/src/features/recipes/settings/nikon-profile';
import type {
  RecipeAttachment,
  RecipeImage,
} from '@/src/features/recipes/recipe-types';

it('creates a Nikon recipe with the selected camera model', async () => {
  const runAsync = jest.fn(async () => ({
    changes: 1,
    lastInsertRowId: 0,
  }));
  const withTransactionAsync = jest.fn(async (task: () => Promise<void>) => {
    await task();
  });
  const db = {
    getFirstAsync: jest.fn(async () => ({ id: 'recipe-id' })),
    runAsync,
    withTransactionAsync,
  } as unknown as SQLiteDatabase;

  const image: RecipeImage = {
    id: 'image-id',
    uri: 'file:///recipe.jpg',
    thumbnailUri: 'file:///recipe-thumbnail.jpg',
    width: 1200,
    height: 800,
    sortOrder: 0,
    createdAt: 123,
  };
  const attachment: RecipeAttachment = {
    id: 'attachment-id',
    name: 'portrait.ncp',
    uri: 'file:///portrait.ncp',
    mimeType: 'application/octet-stream',
    size: 2048,
    sortOrder: 0,
    createdAt: 456,
  };

  await createRecipe(
    db,
    {
      cameraModelId: 'nikon-z8',
      name: 'Soft Portrait',
      description: 'Low contrast portrait setup',
      collectionIds: ['collection-id'],
      settings: defaultNikonSettings,
    },
    [image],
    [attachment]
  );

  expect(runAsync).toHaveBeenCalledWith(
    expect.stringContaining('INSERT INTO recipes'),
    'recipe-id',
    'nikon-z8',
    'Soft Portrait',
    'Low contrast portrait setup',
    JSON.stringify(defaultNikonSettings),
    expect.any(Number),
    expect.any(Number)
  );
  expect(runAsync).toHaveBeenCalledWith(
    'DELETE FROM recipe_images WHERE recipe_id = ?',
    'recipe-id'
  );
  expect(runAsync).toHaveBeenCalledWith(
    expect.stringContaining('INSERT INTO recipe_images'),
    'image-id',
    'recipe-id',
    image.uri,
    image.thumbnailUri,
    image.width,
    image.height,
    0,
    image.createdAt
  );
  expect(runAsync).toHaveBeenCalledWith(
    'DELETE FROM recipe_attachments WHERE recipe_id = ?',
    'recipe-id'
  );
  expect(runAsync).toHaveBeenCalledWith(
    expect.stringContaining('INSERT INTO recipe_attachments'),
    attachment.id,
    'recipe-id',
    attachment.name,
    attachment.uri,
    attachment.mimeType,
    attachment.size,
    0,
    attachment.createdAt
  );
  expect(runAsync).toHaveBeenCalledWith(
    'DELETE FROM collection_recipes WHERE recipe_id = ?',
    'recipe-id'
  );
  expect(runAsync).toHaveBeenCalledWith(
    expect.stringContaining('INSERT INTO collection_recipes'),
    'collection-id',
    'recipe-id',
    0
  );

  await deleteRecipe(db, 'recipe-id');
  expect(runAsync).toHaveBeenLastCalledWith(
    'DELETE FROM recipes WHERE id = ?',
    'recipe-id'
  );
});
