import { migrateDatabase } from '@/src/database/migrate';
import { SQLiteProvider } from 'expo-sqlite';
import type { PropsWithChildren } from 'react';

const DATABASE_NAME = 'photo-recipe.db';

export function DatabaseProvider({ children }: PropsWithChildren) {
  return (
    <SQLiteProvider databaseName={DATABASE_NAME} onInit={migrateDatabase}>
      {children}
    </SQLiteProvider>
  );
}
