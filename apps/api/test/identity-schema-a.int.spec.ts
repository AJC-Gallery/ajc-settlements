import { randomUUID } from "node:crypto";
import type { EntityManager } from "typeorm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { loadDatabaseUrl } from "../src/config/config.js";
import { Database } from "../src/platform/database.js";
import { loadMigratorUrl, migrateUp } from "../src/platform/migrator.js";

const TABLES = ["person", "credential", "email_verification_code", "password_reset_token"];
const ARGON2ID_HASH = "$argon2id$v=19$m=19456,t=2,p=1$c29tZXNhbHQ$ZmFrZWhhc2g";
const HASH_32_BYTES_HEX = "ab".repeat(32);

let migrator: Database;
let app: Database;

/** Carries a result out of a transaction that is always rolled back, so no test leaves rows behind. */
class Rollback extends Error {
  readonly result: unknown;

  constructor(result: unknown) {
    super("rolled back");
    this.result = result;
  }
}

async function rolledBack<T>(db: Database, work: (manager: EntityManager) => Promise<T>): Promise<T> {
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

interface PersonFields {
  readonly locale?: string;
  readonly name?: string;
  readonly verified?: boolean;
  readonly retiredAt?: boolean;
  readonly retiredReason?: string;
}

async function newPerson(manager: EntityManager, fields: PersonFields = {}): Promise<string> {
  const rows = (await manager.query(
    `INSERT INTO person (email, email_normalised, locale, name, email_verified_at, retired_at, retired_reason)
     VALUES ($1, $1, $2, $3, CASE WHEN $4::boolean THEN now() END, CASE WHEN $5::boolean THEN now() END, $6)
     RETURNING id`,
    [
      `${randomUUID()}@example.test`,
      fields.locale ?? "en",
      fields.name ?? null,
      fields.verified ?? false,
      fields.retiredAt ?? false,
      fields.retiredReason ?? null,
    ],
  )) as { id: string }[];
  const [row] = rows;
  if (row === undefined) throw new Error("no person was created");
  return row.id;
}

interface CodeFields {
  readonly purpose?: string;
  readonly hmacHex?: string;
  readonly lifetimeSeconds?: number;
  readonly attempts?: number;
  readonly pendingName?: string;
  readonly pendingHash?: string;
  readonly closed?: boolean;
  readonly closedReason?: string;
}

function newCode(manager: EntityManager, personId: string, fields: CodeFields = {}): Promise<unknown> {
  return manager.query(
    `INSERT INTO email_verification_code
       (person_id, purpose, code_hmac, expires_at, attempts, pending_name, pending_password_hash, closed_at, closed_reason)
     VALUES ($1, $2, decode($3, 'hex'), now() + make_interval(secs => $4), $5, $6, $7,
             CASE WHEN $8::boolean THEN now() END, $9)`,
    [
      personId,
      fields.purpose ?? "sign_up",
      fields.hmacHex ?? HASH_32_BYTES_HEX,
      fields.lifetimeSeconds ?? 600,
      fields.attempts ?? 0,
      fields.pendingName ?? null,
      fields.pendingHash ?? null,
      fields.closed ?? false,
      fields.closedReason ?? null,
    ],
  );
}

interface TokenFields {
  readonly hashHex?: string;
  readonly lifetimeSeconds?: number;
}

function newResetToken(manager: EntityManager, personId: string, fields: TokenFields = {}): Promise<unknown> {
  return manager.query(
    `INSERT INTO password_reset_token (person_id, token_sha256, expires_at)
     VALUES ($1, decode($2, 'hex'), now() + make_interval(secs => $3))`,
    [personId, fields.hashHex ?? HASH_32_BYTES_HEX, fields.lifetimeSeconds ?? 3600],
  );
}

const newCredential = (manager: EntityManager, personId: string): Promise<unknown> =>
  manager.query("INSERT INTO credential (person_id, password_hash) VALUES ($1, $2)", [personId, ARGON2ID_HASH]);

beforeAll(async () => {
  await migrateUp(loadMigratorUrl());
  migrator = new Database({ databaseUrl: loadMigratorUrl(), dbPoolMax: 1 });
  app = new Database({ databaseUrl: loadDatabaseUrl(), dbPoolMax: 1 });
});

afterAll(async () => {
  await migrator.close();
  await app.close();
});

describe("identity tables: person and credential", () => {
  it("one identity per person: refuses a second person with the same normalised email", async () => {
    const insert = "INSERT INTO person (email, email_normalised, locale) VALUES ($1, 'ana@example.test', 'en')";
    await expect(
      rolledBack(migrator, async (m) => {
        await m.query(insert, ["Ana@Example.test"]);
        await m.query(insert, ["ANA@example.test"]);
      }),
    ).rejects.toThrow(/person_email_normalised_unique/);
  });

  it("counts a name in characters, not bytes, when it is 100 accented characters", async () => {
    await expect(rolledBack(migrator, (m) => newPerson(m, { name: "é".repeat(100) }))).resolves.toEqual(
      expect.any(String),
    );
  });

  it.each<[string, PersonFields, RegExp]>([
    ["a confirmed person without a name", { verified: true }, /person_confirmed_has_name/],
    ["an unknown language", { locale: "de" }, /person_locale_known/],
    ["a name of 101 characters", { name: "é".repeat(101) }, /person_name_length/],
    ["an empty name", { name: "" }, /person_name_length/],
    ["a retirement without a reason", { retiredAt: true }, /person_retired_pair/],
    ["a retirement reason without a date", { retiredReason: "abuse" }, /person_retired_pair/],
    ["an unknown retirement reason", { retiredAt: true, retiredReason: "bored" }, /person_retired_reason_known/],
  ])("refuses %s", async (_label, fields, message) => {
    await expect(rolledBack(migrator, (m) => newPerson(m, fields))).rejects.toThrow(message);
  });

  it("refuses a credential whose hash is not argon2id", async () => {
    await expect(
      rolledBack(migrator, async (m) =>
        m.query("INSERT INTO credential (person_id, password_hash) VALUES ($1, 'plain-text')", [await newPerson(m)]),
      ),
    ).rejects.toThrow(/credential_hash_is_argon2id/);
  });

  it("refuses a second credential for one person", async () => {
    await expect(
      rolledBack(migrator, async (m) => {
        const id = await newPerson(m);
        await newCredential(m, id);
        await newCredential(m, id);
      }),
    ).rejects.toThrow(/duplicate key/);
  });

  it("refuses a credential for a person who does not exist", async () => {
    await expect(rolledBack(migrator, (m) => newCredential(m, randomUUID()))).rejects.toThrow(/foreign key/);
  });

  it("refuses to delete a person who has a credential", async () => {
    await expect(
      rolledBack(migrator, async (m) => {
        const id = await newPerson(m);
        await newCredential(m, id);
        await m.query("DELETE FROM person WHERE id = $1", [id]);
      }),
    ).rejects.toThrow(/foreign key/);
  });
});

describe("identity tables: codes and reset tokens", () => {
  it("allows several live codes for one person", async () => {
    const rows = await rolledBack(migrator, async (m) => {
      const id = await newPerson(m);
      await newCode(m, id);
      await newCode(m, id);
      return m.query("SELECT count(*)::int AS n FROM email_verification_code WHERE person_id = $1 AND closed_at IS NULL", [id]);
    });
    expect(rows).toEqual([{ n: 2 }]);
  });

  it("stores an open code with pending data and a closed code without it", async () => {
    await expect(
      rolledBack(migrator, async (m) => {
        const id = await newPerson(m);
        await newCode(m, id, { pendingName: "Ana", pendingHash: ARGON2ID_HASH });
        await newCode(m, id, { closed: true, closedReason: "used" });
      }),
    ).resolves.toBeUndefined();
  });

  it.each<[string, CodeFields, RegExp]>([
    ["a code hash that is not 32 bytes", { hmacHex: "abcd" }, /email_verification_code_hmac_length/],
    ["an expiry that is not after creation", { lifetimeSeconds: 0 }, /expires_after_created/],
    ["negative attempts", { attempts: -1 }, /attempts_not_negative/],
    ["an unknown purpose", { purpose: "login" }, /purpose_known/],
    ["a pending name without a pending password hash", { pendingName: "Ana" }, /pending_pair/],
    ["a pending password hash without a pending name", { pendingHash: ARGON2ID_HASH }, /pending_pair/],
    ["a pending hash that is not argon2id", { pendingName: "Ana", pendingHash: "plain" }, /pending_hash_is_argon2id/],
    ["a closed time without a reason", { closed: true }, /closed_pair/],
    ["a closed reason without a time", { closedReason: "used" }, /closed_pair/],
    ["an unknown closed reason", { closed: true, closedReason: "lost" }, /closed_reason_known/],
    ["a closed code that still has pending data", { closed: true, closedReason: "used", pendingName: "Ana", pendingHash: ARGON2ID_HASH }, /closed_has_no_pending/],
  ])("refuses %s", async (_label, fields, message) => {
    await expect(rolledBack(migrator, async (m) => newCode(m, await newPerson(m), fields))).rejects.toThrow(message);
  });

  it.each<[string, TokenFields, RegExp]>([
    ["a reset token hash that is not 32 bytes", { hashHex: "abcd" }, /password_reset_token_hash_length/],
    ["a reset token that expires when it is created", { lifetimeSeconds: 0 }, /expires_after_created/],
  ])("refuses %s", async (_label, fields, message) => {
    await expect(rolledBack(migrator, async (m) => newResetToken(m, await newPerson(m), fields))).rejects.toThrow(
      message,
    );
  });

  it("refuses a second reset token with the same hash", async () => {
    await expect(
      rolledBack(migrator, async (m) => {
        const id = await newPerson(m);
        await newResetToken(m, id);
        await newResetToken(m, id);
      }),
    ).rejects.toThrow(/password_reset_token_hash_unique/);
  });
});

describe("rights of the application role on the identity tables", () => {
  it("lets ajc_app read, insert and update a person", async () => {
    const rows = await rolledBack(app, async (m) => {
      const id = await newPerson(m);
      await m.query("UPDATE person SET name = 'Ana', email_verified_at = now() WHERE id = $1", [id]);
      return m.query("SELECT name FROM person WHERE id = $1", [id]);
    });
    expect(rows).toEqual([{ name: "Ana" }]);
  });

  it.each(TABLES)("refuses ajc_app a DELETE on %s", async (table) => {
    await expect(rolledBack(app, (m) => m.query(`DELETE FROM ${table}`))).rejects.toThrow(/permission denied/);
  });
});
