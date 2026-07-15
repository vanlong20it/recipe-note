import type {
  FilterPreset,
  ImageAdjustments,
} from '@/src/features/editor/types/editor-document';
import type { SQLiteDatabase } from 'expo-sqlite';

type FilterPresetRow = {
  id: string;
  name: string;
  adjustmentsJson: string;
};

export async function listFilterPresets(
  db: SQLiteDatabase,
): Promise<FilterPreset[]> {
  const rows = await db.getAllAsync<FilterPresetRow>(`
    SELECT id, name, adjustments_json AS adjustmentsJson
    FROM filter_presets
    ORDER BY updated_at DESC
  `);

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    adjustments: JSON.parse(row.adjustmentsJson) as ImageAdjustments,
  }));
}

export async function createFilterPreset(
  db: SQLiteDatabase,
  name: string,
  adjustments: ImageAdjustments,
) {
  const now = Date.now();
  await db.runAsync(
    `INSERT INTO filter_presets
      (id, name, adjustments_json, created_at, updated_at)
     VALUES (lower(hex(randomblob(16))), ?, ?, ?, ?)`,
    name.trim(),
    JSON.stringify(adjustments),
    now,
    now,
  );
}
