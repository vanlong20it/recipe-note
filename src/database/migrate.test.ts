import { migrateDatabase } from '@/src/database/migrate';
import type { SQLiteDatabase } from 'expo-sqlite';
import { describe, expect, it, jest } from '@jest/globals';

function createDatabase(userVersion: number) {
  const execAsync = jest.fn(async () => undefined);
  const getFirstAsync = jest.fn(async () => ({ user_version: userVersion }));
  const withTransactionAsync = jest.fn(async (task: () => Promise<void>) => {
    await task();
  });

  return {
    db: {
      execAsync,
      getFirstAsync,
      withTransactionAsync,
    } as unknown as SQLiteDatabase,
    execAsync,
    withTransactionAsync,
  };
}

describe('migrateDatabase', () => {
  it('applies pending migrations and records the latest version', async () => {
    const { db, execAsync, withTransactionAsync } = createDatabase(0);

    await migrateDatabase(db);

    expect(withTransactionAsync).toHaveBeenCalledTimes(7);
    expect(execAsync).toHaveBeenCalledWith('PRAGMA user_version = 7');
  });

  it('does not reapply the current migration', async () => {
    const { db, withTransactionAsync } = createDatabase(7);

    await migrateDatabase(db);

    expect(withTransactionAsync).not.toHaveBeenCalled();
  });
});
