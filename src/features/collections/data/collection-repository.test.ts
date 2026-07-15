import {
  deleteCollection,
  getCollectionById,
  updateCollection,
} from '@/src/features/collections/data/collection-repository';
import { expect, it, jest } from '@jest/globals';
import type { SQLiteDatabase } from 'expo-sqlite';

it('loads a collection with recipes and updates its name', async () => {
  const recipe = {
    id: 'recipe-id',
    name: 'Soft Portrait',
    description: '',
    cameraName: 'Nikon Z8',
    pictureControl: 'custom',
    whiteBalance: 'cloudy',
    updatedAt: 123,
  };
  const runAsync = jest.fn(async () => ({ changes: 1, lastInsertRowId: 0 }));
  const db = {
    getFirstAsync: jest.fn(async () => ({
      id: 'collection-id',
      name: 'Portrait',
      recipeCount: 1,
      updatedAt: 456,
    })),
    getAllAsync: jest.fn(async () => [recipe]),
    runAsync,
  } as unknown as SQLiteDatabase;

  await expect(getCollectionById(db, 'collection-id')).resolves.toEqual({
    id: 'collection-id',
    name: 'Portrait',
    recipeCount: 1,
    updatedAt: 456,
    recipes: [recipe],
  });

  await updateCollection(db, 'collection-id', { name: 'Street' });

  expect(runAsync).toHaveBeenCalledWith(
    expect.stringContaining('UPDATE collections'),
    'Street',
    expect.any(Number),
    'collection-id'
  );

  await deleteCollection(db, 'collection-id');
  expect(runAsync).toHaveBeenLastCalledWith(
    'DELETE FROM collections WHERE id = ?',
    'collection-id'
  );
});
