import type { CreateCollectionValues } from '@/src/features/collections/collection-schema';
import type { CollectionDetail } from '@/src/features/collections/collection-types';
import {
  deleteCollection,
  getCollectionById,
  updateCollection,
} from '@/src/features/collections/data/collection-repository';
import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';

export function useCollection(collectionId: string) {
  const db = useSQLiteContext();
  const [collection, setCollection] = useState<
    CollectionDetail | null | undefined
  >();
  const [error, setError] = useState<string>();

  const refresh = useCallback(async () => {
    setError(undefined);

    try {
      setCollection(await getCollectionById(db, collectionId));
    } catch {
      setError('Could not load this collection.');
    }
  }, [collectionId, db]);

  const save = useCallback(
    async (values: CreateCollectionValues) => {
      await updateCollection(db, collectionId, values);
      await refresh();
    },
    [collectionId, db, refresh]
  );

  const remove = useCallback(async () => {
    await deleteCollection(db, collectionId);
    setCollection(null);
  }, [collectionId, db]);

  useFocusEffect(
    useCallback(() => {
      void refresh();
    }, [refresh])
  );

  return {
    collection,
    isLoading: collection === undefined && !error,
    error,
    refresh,
    save,
    remove,
  };
}
