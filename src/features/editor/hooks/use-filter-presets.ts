import {
  createFilterPreset,
  listFilterPresets,
} from '@/src/features/editor/data/filter-preset-repository';
import type { ImageAdjustments } from '@/src/features/editor/types/editor-document';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useState } from 'react';

export function useFilterPresets() {
  const db = useSQLiteContext();
  const [presets, setPresets] = useState<
    Awaited<ReturnType<typeof listFilterPresets>>
  >([]);

  const refresh = useCallback(async () => {
    setPresets(await listFilterPresets(db));
  }, [db]);

  const savePreset = useCallback(
    async (name: string, adjustments: ImageAdjustments) => {
      await createFilterPreset(db, name, adjustments);
      await refresh();
    },
    [db, refresh],
  );

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { presets, savePreset };
}
