import { randomUUID } from "node:crypto";
import type { EntityManager } from "typeorm";
import type { Database } from "../../src/platform/database.js";

/** Carries a result out of a transaction that is always rolled back, so no test leaves rows behind. */
class Rollback extends Error {
  readonly result: unknown;

  constructor(result: unknown) {
    super("rolled back");
    this.result = result;
  }
}

/** Runs `work` in a transaction on `db` and always rolls it back. An error from `work` is rethrown. */
export async function rolledBack<T>(db: Database, work: (manager: EntityManager) => Promise<T>): Promise<T> {
  try {
    await db.transaction({}, async (manager) => {
      throw new Rollback(await work(manager));
    });
  } catch (error) {
    if (error instanceof Rollback) return error.result as T;
    throw error;
  }
  throw new Error("the transaction did not roll back");
}

/** A minimal person row, for tests of tables that point at a person. Returns its id. */
export async function newPerson(manager: EntityManager): Promise<string> {
  const rows = (await manager.query(
    "INSERT INTO person (email, email_normalised, locale) VALUES ($1, $1, 'en') RETURNING id",
    [`${randomUUID()}@example.test`],
  )) as { id: string }[];
  const [row] = rows;
  if (row === undefined) throw new Error("no person was created");
  return row.id;
}
