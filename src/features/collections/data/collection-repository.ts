import type { CreateCollectionValues } from '@/src/features/collections/collection-schema';
import type {
  CollectionDetail,
  CollectionSummary,
} from '@/src/features/collections/collection-types';
import type { RecipeSummary } from '@/src/features/recipes/recipe-types';
import type { SQLiteDatabase } from 'expo-sqlite';

export function listCollections(db: SQLiteDatabase) {
  return db.getAllAsync<CollectionSummary>(`
    SELECT
      collections.id,
      collections.name,
      COUNT(collection_recipes.recipe_id) AS recipeCount,
      collections.updated_at AS updatedAt
    FROM collections
    LEFT JOIN collection_recipes
      ON collection_recipes.collection_id = collections.id
    GROUP BY collections.id
    ORDER BY collections.updated_at DESC
  `);
}

export function createCollection(
  db: SQLiteDatabase,
  values: CreateCollectionValues
) {
  const now = Date.now();
  return db.runAsync(
    `INSERT INTO collections (id, name, created_at, updated_at)
     VALUES (lower(hex(randomblob(16))), ?, ?, ?)`,
    values.name,
    now,
    now
  );
}

export async function getCollectionById(
  db: SQLiteDatabase,
  collectionId: string
) {
  const collection = await db.getFirstAsync<CollectionSummary>(
    `SELECT
      collections.id,
      collections.name,
      COUNT(collection_recipes.recipe_id) AS recipeCount,
      collections.updated_at AS updatedAt
    FROM collections
    LEFT JOIN collection_recipes
      ON collection_recipes.collection_id = collections.id
    WHERE collections.id = ?
    GROUP BY collections.id`,
    collectionId
  );

  if (!collection) return null;

  const recipes = await db.getAllAsync<RecipeSummary>(
    `SELECT
      recipes.id,
      recipes.name,
      recipes.description,
      camera_brands.name || ' ' || camera_models.name AS cameraName,
      json_extract(recipes.settings_json, '$.pictureControl') AS pictureControl,
      json_extract(recipes.settings_json, '$.whiteBalance') AS whiteBalance,
      COALESCE(json_extract(recipes.settings_json, '$.wbAmberBlue'), 0) AS wbAmberBlue,
      COALESCE(json_extract(recipes.settings_json, '$.wbGreenMagenta'), 0) AS wbGreenMagenta,
      COALESCE(json_extract(recipes.settings_json, '$.exposureCompensationFrom'), 0) AS exposureCompensationFrom,
      COALESCE(json_extract(recipes.settings_json, '$.exposureCompensationTo'), 0) AS exposureCompensationTo,
      (
        SELECT recipe_images.thumbnail_uri
        FROM recipe_images
        WHERE recipe_images.recipe_id = recipes.id
        ORDER BY recipe_images.sort_order, recipe_images.created_at
        LIMIT 1
      ) AS previewImageUri,
      recipes.updated_at AS updatedAt
    FROM collection_recipes
    JOIN recipes ON recipes.id = collection_recipes.recipe_id
    JOIN camera_models ON camera_models.id = recipes.camera_model_id
    JOIN camera_brands ON camera_brands.id = camera_models.brand_id
    WHERE collection_recipes.collection_id = ?
    ORDER BY collection_recipes.sort_order, recipes.updated_at DESC`,
    collectionId
  );

  return { ...collection, recipes } satisfies CollectionDetail;
}

export function updateCollection(
  db: SQLiteDatabase,
  collectionId: string,
  values: CreateCollectionValues
) {
  return db.runAsync(
    `UPDATE collections
     SET name = ?, updated_at = ?
     WHERE id = ?`,
    values.name,
    Date.now(),
    collectionId
  );
}

export function deleteCollection(db: SQLiteDatabase, collectionId: string) {
  return db.runAsync('DELETE FROM collections WHERE id = ?', collectionId);
}
