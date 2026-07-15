export type Migration = {
  version: number;
  sql: string;
};

export const migrations: readonly Migration[] = [
  {
    version: 1,
    sql: `
      CREATE TABLE camera_brands (
        id TEXT PRIMARY KEY NOT NULL,
        name TEXT NOT NULL UNIQUE
      );

      CREATE TABLE camera_models (
        id TEXT PRIMARY KEY NOT NULL,
        brand_id TEXT NOT NULL REFERENCES camera_brands(id) ON DELETE RESTRICT,
        name TEXT NOT NULL,
        slug TEXT NOT NULL,
        UNIQUE (brand_id, slug)
      );

      CREATE TABLE recipes (
        id TEXT PRIMARY KEY NOT NULL,
        camera_model_id TEXT NOT NULL REFERENCES camera_models(id) ON DELETE RESTRICT,
        name TEXT NOT NULL,
        description TEXT NOT NULL DEFAULT '',
        settings_schema_version INTEGER NOT NULL DEFAULT 1,
        settings_json TEXT NOT NULL DEFAULT '{}' CHECK (json_valid(settings_json)),
        is_favorite INTEGER NOT NULL DEFAULT 0 CHECK (is_favorite IN (0, 1)),
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL
      );

      CREATE TABLE recipe_images (
        id TEXT PRIMARY KEY NOT NULL,
        recipe_id TEXT NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
        uri TEXT NOT NULL,
        thumbnail_uri TEXT NOT NULL,
        width INTEGER NOT NULL CHECK (width > 0),
        height INTEGER NOT NULL CHECK (height > 0),
        sort_order INTEGER NOT NULL DEFAULT 0,
        created_at INTEGER NOT NULL
      );

      CREATE TABLE tags (
        id TEXT PRIMARY KEY NOT NULL,
        name TEXT NOT NULL,
        normalized_name TEXT NOT NULL UNIQUE
      );

      CREATE TABLE recipe_tags (
        recipe_id TEXT NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
        tag_id TEXT NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
        PRIMARY KEY (recipe_id, tag_id)
      );

      CREATE TABLE collections (
        id TEXT PRIMARY KEY NOT NULL,
        name TEXT NOT NULL,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL
      );

      CREATE TABLE collection_recipes (
        collection_id TEXT NOT NULL REFERENCES collections(id) ON DELETE CASCADE,
        recipe_id TEXT NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
        sort_order INTEGER NOT NULL DEFAULT 0,
        PRIMARY KEY (collection_id, recipe_id)
      );

      CREATE INDEX recipes_camera_model_idx ON recipes(camera_model_id);
      CREATE INDEX recipes_updated_at_idx ON recipes(updated_at DESC);
      CREATE INDEX recipe_images_recipe_idx ON recipe_images(recipe_id, sort_order);
      CREATE INDEX collection_recipes_order_idx
        ON collection_recipes(collection_id, sort_order);

      INSERT INTO camera_brands (id, name) VALUES ('nikon', 'Nikon');
      INSERT INTO camera_models (id, brand_id, name, slug)
        VALUES ('nikon-zf', 'nikon', 'Zf', 'zf');
    `,
  },
  {
    version: 2,
    sql: `
      CREATE TABLE recipe_attachments (
        id TEXT PRIMARY KEY NOT NULL,
        recipe_id TEXT NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
        name TEXT NOT NULL,
        uri TEXT NOT NULL,
        mime_type TEXT,
        size INTEGER CHECK (size IS NULL OR size >= 0),
        sort_order INTEGER NOT NULL DEFAULT 0,
        created_at INTEGER NOT NULL
      );

      CREATE INDEX recipe_attachments_recipe_idx
        ON recipe_attachments(recipe_id, sort_order);
    `,
  },
  {
    version: 3,
    sql: `
      INSERT OR IGNORE INTO camera_models (id, brand_id, name, slug) VALUES
        ('nikon-z6', 'nikon', 'Z6', 'z6'),
        ('nikon-z5ii', 'nikon', 'Z5II', 'z5ii'),
        ('nikon-z8', 'nikon', 'Z8', 'z8'),
        ('nikon-z9', 'nikon', 'Z9', 'z9');
    `,
  },
  {
    version: 4,
    sql: `
      INSERT OR IGNORE INTO camera_models (id, brand_id, name, slug) VALUES
        ('nikon-z7ii', 'nikon', 'Z7II', 'z7ii'),
        ('nikon-z7', 'nikon', 'Z7', 'z7'),
        ('nikon-z6iii', 'nikon', 'Z6III', 'z6iii'),
        ('nikon-z6ii', 'nikon', 'Z6II', 'z6ii'),
        ('nikon-z5', 'nikon', 'Z5', 'z5'),
        ('nikon-z50ii', 'nikon', 'Z50II', 'z50ii'),
        ('nikon-z50', 'nikon', 'Z50', 'z50'),
        ('nikon-z30', 'nikon', 'Z30', 'z30'),
        ('nikon-zfc', 'nikon', 'Zfc', 'zfc'),
        ('nikon-zr', 'nikon', 'ZR', 'zr');
    `,
  },
  {
    version: 5,
    sql: `
      CREATE TABLE filter_presets (
        id TEXT PRIMARY KEY NOT NULL,
        name TEXT NOT NULL,
        adjustments_json TEXT NOT NULL CHECK (json_valid(adjustments_json)),
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL
      );

      CREATE INDEX filter_presets_updated_at_idx
        ON filter_presets(updated_at DESC);
    `,
  },
  {
    version: 6,
    sql: `
      DROP TABLE IF EXISTS filter_presets;
    `,
  },
  {
    version: 7,
    sql: `
      CREATE TABLE seed_runs (
        id TEXT PRIMARY KEY NOT NULL,
        applied_at INTEGER NOT NULL
      );
    `,
  },
];
