import { migrateDatabase } from '@/src/database/migrate';
import { seedDefaultRecipes } from '@/src/database/seed-default-recipes';
import { SQLiteProvider } from 'expo-sqlite';
import type { PropsWithChildren } from 'react';

const DATABASE_NAME = 'photo-recipe.db';

async function initializeDatabase(db: Parameters<typeof migrateDatabase>[0]) {
  await migrateDatabase(db);
  await seedDefaultRecipes(db);
}

export function DatabaseProvider({ children }: PropsWithChildren) {
  return (
    <SQLiteProvider databaseName={DATABASE_NAME} onInit={initializeDatabase}>
      {children}
    </SQLiteProvider>
  );
}
