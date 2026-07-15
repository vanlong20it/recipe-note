import {
  defaultRecipeSeeds,
  type DefaultRecipeSeed,
} from '@/src/database/default-recipe-seeds';
import { defaultCollectionSeeds } from '@/src/database/default-collection-seeds';
import {
  defaultRecipeImageSeeds,
  type DefaultRecipeImageSeed,
} from '@/src/database/default-recipe-image-seeds';
import { Asset } from 'expo-asset';
import { Directory, File, Paths } from 'expo-file-system';
import type { SQLiteDatabase } from 'expo-sqlite';

const SEED_ID = 'serbanjpg-nikon-v1';
const IMAGE_SEED_ID = 'serbanjpg-nikon-images-v1';
const COLLECTION_SEED_ID = 'serbanjpg-nikon-collections-v1';

export async function seedDefaultRecipes(db: SQLiteDatabase) {
  await seedRecipesAndAttachments(db);
  await seedRecipeImages(db);
  await seedRecipeCollections(db);
}

async function seedRecipeCollections(db: SQLiteDatabase) {
  const applied = await db.getFirstAsync<{ id: string }>(
    'SELECT id FROM seed_runs WHERE id = ?',
    COLLECTION_SEED_ID
  );
  if (applied) return;

  const now = Date.now();
  await db.withTransactionAsync(async () => {
    for (const collection of defaultCollectionSeeds) {
      await db.runAsync(
        `INSERT OR IGNORE INTO collections (id, name, created_at, updated_at)
         VALUES (?, ?, ?, ?)`,
        collection.id,
        collection.name,
        now,
        now
      );

      for (const [sortOrder, recipeId] of collection.recipeIds.entries()) {
        await db.runAsync(
          `INSERT OR IGNORE INTO collection_recipes (
            collection_id, recipe_id, sort_order
          )
          SELECT ?, recipes.id, ?
          FROM recipes
          WHERE recipes.id = ?`,
          collection.id,
          sortOrder,
          recipeId
        );
      }
    }

    await db.runAsync(
      'INSERT INTO seed_runs (id, applied_at) VALUES (?, ?)',
      COLLECTION_SEED_ID,
      now
    );
  });
}

async function seedRecipesAndAttachments(db: SQLiteDatabase) {
  const applied = await db.getFirstAsync<{ id: string }>(
    'SELECT id FROM seed_runs WHERE id = ?',
    SEED_ID
  );
  if (applied) return;

  const presetDirectory = new Directory(
    Paths.document,
    'default-recipe-files',
    'serbanjpg'
  );
  presetDirectory.create({ idempotent: true, intermediates: true });
  const attachments: PreparedAttachment[] = [];

  for (const recipe of defaultRecipeSeeds) {
    attachments.push(await prepareAttachment(recipe, presetDirectory));
  }

  await db.withTransactionAsync(async () => {
    for (const [index, recipe] of defaultRecipeSeeds.entries()) {
      const attachment = attachments[index];
      await db.runAsync(
        `INSERT OR IGNORE INTO recipes (
          id, camera_model_id, name, description, settings_schema_version,
          settings_json, is_favorite, created_at, updated_at
        ) VALUES (?, 'nikon-zf', ?, ?, 4, ?, 0, ?, ?)`,
        recipe.id,
        recipe.name,
        `Preset by Serban JPG. Source: ${recipe.sourceUrl}`,
        JSON.stringify(recipe.settings),
        recipe.publishedAt,
        recipe.publishedAt
      );
      await db.runAsync(
        `INSERT OR IGNORE INTO recipe_attachments (
          id, recipe_id, name, uri, mime_type, size, sort_order, created_at
        ) VALUES (?, ?, ?, ?, 'application/octet-stream', ?, 0, ?)`,
        `${recipe.id}-np3`,
        recipe.id,
        recipe.attachmentName,
        attachment.uri,
        attachment.size,
        recipe.publishedAt
      );
    }

    await db.runAsync(
      'INSERT INTO seed_runs (id, applied_at) VALUES (?, ?)',
      SEED_ID,
      Date.now()
    );
  });
}

async function seedRecipeImages(db: SQLiteDatabase) {
  const applied = await db.getFirstAsync<{ id: string }>(
    'SELECT id FROM seed_runs WHERE id = ?',
    IMAGE_SEED_ID
  );
  if (applied) return;

  const imageDirectory = new Directory(Paths.document, 'recipe-images');
  imageDirectory.create({ idempotent: true, intermediates: true });
  const images: PreparedImage[] = [];

  for (const image of defaultRecipeImageSeeds) {
    images.push(await prepareImage(image, imageDirectory));
  }

  const publishedAtByRecipe = new Map(
    defaultRecipeSeeds.map((recipe) => [recipe.id, recipe.publishedAt])
  );

  await db.withTransactionAsync(async () => {
    for (const [index, image] of defaultRecipeImageSeeds.entries()) {
      const prepared = images[index];
      await db.runAsync(
        `INSERT OR IGNORE INTO recipe_images (
          id, recipe_id, uri, thumbnail_uri, width, height, sort_order, created_at
        )
        SELECT ?, ?, ?, ?, ?, ?, ?, ?
        WHERE EXISTS (SELECT 1 FROM recipes WHERE id = ?)`,
        image.id,
        image.recipeId,
        prepared.uri,
        prepared.uri,
        prepared.width,
        prepared.height,
        image.sortOrder,
        publishedAtByRecipe.get(image.recipeId) ?? Date.now(),
        image.recipeId
      );
    }

    await db.runAsync(
      'INSERT INTO seed_runs (id, applied_at) VALUES (?, ?)',
      IMAGE_SEED_ID,
      Date.now()
    );
  });
}

type PreparedAttachment = {
  readonly uri: string;
  readonly size: number;
};

type PreparedImage = {
  readonly uri: string;
  readonly width: number;
  readonly height: number;
};

async function prepareAttachment(
  recipe: DefaultRecipeSeed,
  presetDirectory: Directory
): Promise<PreparedAttachment> {
  const target = new File(presetDirectory, recipe.attachmentName);

  if (!target.exists) {
    const asset = Asset.fromModule(recipe.assetModule);
    const source = await getAssetFile(asset, recipe.attachmentName);
    source.copy(target);
  }

  return { uri: target.uri, size: target.size };
}

async function prepareImage(
  image: DefaultRecipeImageSeed,
  imageDirectory: Directory
): Promise<PreparedImage> {
  const asset = Asset.fromModule(image.assetModule);
  const target = new File(imageDirectory, `${image.id}.jpg`);

  if (!target.exists) {
    const source = await getAssetFile(asset, `${image.id}.jpg`);
    source.copy(target);
  }

  if (!asset.width || !asset.height) {
    throw new Error(`Could not read dimensions for ${image.id}.jpg.`);
  }

  return { uri: target.uri, width: asset.width, height: asset.height };
}

async function getAssetFile(asset: Asset, name: string) {
  if (asset.localUri && !asset.localUri.includes(':')) {
    asset.downloaded = false;
    asset.localUri = null;
  }

  await asset.downloadAsync();
  if (!asset.localUri || !asset.localUri.includes(':')) {
    throw new Error(`Could not load ${name}.`);
  }

  return new File(asset.localUri);
}
