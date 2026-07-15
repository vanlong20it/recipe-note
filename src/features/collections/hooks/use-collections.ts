import {
  createCollection,
  listCollections,
} from '@/src/features/collections/data/collection-repository';
import type { CreateCollectionValues } from '@/src/features/collections/collection-schema';
import type { CollectionSummary } from '@/src/features/collections/collection-types';
import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';

export function useCollections() {
  const db = useSQLiteContext();
  const [collections, setCollections] = useState<CollectionSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string>();

  const refresh = useCallback(async () => {
    setError(undefined);

    try {
      setCollections(await listCollections(db));
    } catch {
      setError('Could not load your collections.');
    } finally {
      setIsLoading(false);
    }
  }, [db]);

  const addCollection = useCallback(
    async (values: CreateCollectionValues) => {
      await createCollection(db, values);
      await refresh();
    },
    [db, refresh]
  );

  useFocusEffect(
    useCallback(() => {
      void refresh();
    }, [refresh])
  );

  return { collections, isLoading, error, refresh, addCollection };
}
