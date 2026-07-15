import type { SQLiteDatabase } from 'expo-sqlite';

export type CameraModelOption = {
  id: string;
  label: string;
};

export function listCameraModels(db: SQLiteDatabase) {
  return db.getAllAsync<CameraModelOption>(`
    SELECT
      camera_models.id,
      camera_brands.name || ' ' || camera_models.name AS label
    FROM camera_models
    JOIN camera_brands ON camera_brands.id = camera_models.brand_id
    ORDER BY camera_brands.name, camera_models.name COLLATE NOCASE
  `);
}
