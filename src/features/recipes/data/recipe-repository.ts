import {
  nikonSettingsSchema,
  type CreateRecipeValues,
} from '@/src/features/recipes/recipe-schema';
import type {
  RecipeAttachment,
  RecipeDetail,
  RecipeImage,
  RecipeSummary,
} from '@/src/features/recipes/recipe-types';
import { defaultNikonSettings } from '@/src/features/recipes/settings/nikon-profile';
import type { SQLiteDatabase } from 'expo-sqlite';

export function listRecipes(db: SQLiteDatabase) {
  return db.getAllAsync<RecipeSummary>(`
    SELECT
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
    FROM recipes
    JOIN camera_models ON camera_models.id = recipes.camera_model_id
    JOIN camera_brands ON camera_brands.id = camera_models.brand_id
    ORDER BY recipes.updated_at DESC
  `);
}

type RecipeDetailRow = Omit<
  RecipeDetail,
  'attachments' | 'collectionIds' | 'images' | 'settings'
> & {
  settingsJson: string;
};

export async function getRecipeById(db: SQLiteDatabase, id: string) {
  const row = await db.getFirstAsync<RecipeDetailRow>(
    `SELECT
      recipes.id,
      recipes.camera_model_id AS cameraModelId,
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
      recipes.settings_schema_version AS settingsSchemaVersion,
      recipes.settings_json AS settingsJson,
      recipes.created_at AS createdAt,
      recipes.updated_at AS updatedAt
    FROM recipes
    JOIN camera_models ON camera_models.id = recipes.camera_model_id
    JOIN camera_brands ON camera_brands.id = camera_models.brand_id
    WHERE recipes.id = ?`,
    id
  );

  if (!row) return null;

  const images = await db.getAllAsync<RecipeImage>(
    `SELECT
      id,
      uri,
      thumbnail_uri AS thumbnailUri,
      width,
      height,
      sort_order AS sortOrder,
      created_at AS createdAt
    FROM recipe_images
    WHERE recipe_id = ?
    ORDER BY sort_order, created_at`,
    id
  );
  const attachments = await db.getAllAsync<RecipeAttachment>(
    `SELECT
      id,
      name,
      uri,
      mime_type AS mimeType,
      size,
      sort_order AS sortOrder,
      created_at AS createdAt
    FROM recipe_attachments
    WHERE recipe_id = ?
    ORDER BY sort_order, created_at`,
    id
  );
  const collectionRows = await db.getAllAsync<{ collectionId: string }>(
    `SELECT collection_id AS collectionId
     FROM collection_recipes
     WHERE recipe_id = ?
     ORDER BY sort_order`,
    id
  );
  const { settingsJson, ...recipe } = row;
  return {
    ...recipe,
    images,
    attachments,
    collectionIds: collectionRows.map((item) => item.collectionId),
    settings: parseSettings(settingsJson),
  } satisfies RecipeDetail;
}

export async function createRecipe(
  db: SQLiteDatabase,
  values: CreateRecipeValues,
  images: readonly RecipeImage[] = [],
  attachments: readonly RecipeAttachment[] = []
) {
  const idRow = await db.getFirstAsync<{ id: string }>(
    'SELECT lower(hex(randomblob(16))) AS id'
  );
  if (!idRow) throw new Error('Could not create a recipe ID.');

  const now = Date.now();
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      `INSERT INTO recipes (
        id,
        camera_model_id,
        name,
        description,
        settings_schema_version,
        settings_json,
        is_favorite,
        created_at,
        updated_at
      ) VALUES (?, ?, ?, ?, 4, ?, 0, ?, ?)`,
      idRow.id,
      values.cameraModelId,
      values.name,
      values.description,
      JSON.stringify(values.settings),
      now,
      now
    );
    await replaceRecipeImages(db, idRow.id, images);
    await replaceRecipeAttachments(db, idRow.id, attachments);
    await replaceRecipeCollections(db, idRow.id, values.collectionIds);
  });

  return idRow.id;
}

export async function updateRecipe(
  db: SQLiteDatabase,
  id: string,
  values: CreateRecipeValues,
  images: readonly RecipeImage[] = [],
  attachments: readonly RecipeAttachment[] = []
) {
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      `UPDATE recipes
       SET camera_model_id = ?, name = ?, description = ?, settings_schema_version = 4,
           settings_json = ?, updated_at = ?
       WHERE id = ?`,
      values.cameraModelId,
      values.name,
      values.description,
      JSON.stringify(values.settings),
      Date.now(),
      id
    );
    await replaceRecipeImages(db, id, images);
    await replaceRecipeAttachments(db, id, attachments);
    await replaceRecipeCollections(db, id, values.collectionIds);
  });

  return id;
}

export function deleteRecipe(db: SQLiteDatabase, id: string) {
  return db.runAsync('DELETE FROM recipes WHERE id = ?', id);
}

async function replaceRecipeImages(
  db: SQLiteDatabase,
  recipeId: string,
  images: readonly RecipeImage[]
) {
  await db.runAsync('DELETE FROM recipe_images WHERE recipe_id = ?', recipeId);

  for (const [index, image] of images.entries()) {
    await db.runAsync(
      `INSERT INTO recipe_images (
        id, recipe_id, uri, thumbnail_uri, width, height, sort_order, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      image.id,
      recipeId,
      image.uri,
      image.thumbnailUri,
      image.width,
      image.height,
      index,
      image.createdAt
    );
  }
}

async function replaceRecipeAttachments(
  db: SQLiteDatabase,
  recipeId: string,
  attachments: readonly RecipeAttachment[]
) {
  await db.runAsync(
    'DELETE FROM recipe_attachments WHERE recipe_id = ?',
    recipeId
  );

  for (const [index, attachment] of attachments.entries()) {
    await db.runAsync(
      `INSERT INTO recipe_attachments (
        id, recipe_id, name, uri, mime_type, size, sort_order, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      attachment.id,
      recipeId,
      attachment.name,
      attachment.uri,
      attachment.mimeType,
      attachment.size,
      index,
      attachment.createdAt
    );
  }
}

async function replaceRecipeCollections(
  db: SQLiteDatabase,
  recipeId: string,
  collectionIds: readonly string[]
) {
  await db.runAsync(
    'DELETE FROM collection_recipes WHERE recipe_id = ?',
    recipeId
  );

  for (const [index, collectionId] of collectionIds.entries()) {
    await db.runAsync(
      `INSERT INTO collection_recipes (collection_id, recipe_id, sort_order)
       VALUES (?, ?, ?)`,
      collectionId,
      recipeId,
      index
    );
  }
}

function parseSettings(settingsJson: string) {
  const parsed: unknown = JSON.parse(settingsJson);
  const settings = isRecord(parsed)
    ? { ...defaultNikonSettings, ...parsed }
    : defaultNikonSettings;

  return nikonSettingsSchema.parse(settings);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
