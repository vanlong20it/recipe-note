import { migrateDatabase } from '@/src/database/migrate';
import { seedDefaultRecipes } from '@/src/database/seed-default-recipes';
import { SQLiteProvider, useSQLiteContext } from 'expo-sqlite';
import { useEffect, useRef, type PropsWithChildren } from 'react';

const DATABASE_NAME = 'photo-recipe.db';

export function DatabaseProvider({ children }: PropsWithChildren) {
  return (
    <SQLiteProvider databaseName={DATABASE_NAME} onInit={migrateDatabase}>
      <DefaultRecipeSeeder>{children}</DefaultRecipeSeeder>
    </SQLiteProvider>
  );
}

// Seeds default recipes after the provider has finished migrating and opened the
// database, instead of inside onInit. Keeps onInit fast (migrations only) so the
// provider can't close the database mid-init while a slow seed is still running.
// Best-effort: a failure never blocks the app — children render regardless.
function DefaultRecipeSeeder({ children }: PropsWithChildren) {
  const db = useSQLiteContext();
  const seeded = useRef(false);

  useEffect(() => {
    if (seeded.current) return;
    seeded.current = true;
    seedDefaultRecipes(db).catch((error) => {
      console.error('Default recipe seeding failed; continuing.', error);
    });
  }, [db]);

  return <>{children}</>;
}
