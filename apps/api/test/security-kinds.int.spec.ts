import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { COUNTER_KINDS, SECURITY_EVENT_KINDS } from "../src/common/security-kinds.js";
import { Database } from "../src/platform/database.js";
import { loadMigratorUrl, migrateUp } from "../src/platform/migrator.js";
import { rolledBack } from "./support/rolled-back.js";

let migrator: Database;

beforeAll(async () => {
  await migrateUp(loadMigratorUrl());
  migrator = new Database({ databaseUrl: loadMigratorUrl(), dbPoolMax: 1 });
});

afterAll(async () => {
  await migrator.close();
});

describe("the kinds against the real tables", () => {
  it.each(SECURITY_EVENT_KINDS)("the database accepts the security event kind %s", async (kind) => {
    const insert = "INSERT INTO security_event (kind, request_id) VALUES ($1, 'req-1')";
    await expect(rolledBack(migrator, (m) => m.query(insert, [kind]))).resolves.toBeDefined();
  });

  it.each(COUNTER_KINDS)("the database accepts the counter kind %s", async (kind) => {
    const insert = "INSERT INTO auth_counter (kind, key_hash) VALUES ($1, decode(repeat('ab', 32), 'hex'))";
    await expect(rolledBack(migrator, (m) => m.query(insert, [kind]))).resolves.toBeDefined();
  });

  it("the database refuses a kind outside the format", async () => {
    const insert = "INSERT INTO security_event (kind, request_id) VALUES ('Not A Kind', 'req-1')";
    await expect(rolledBack(migrator, (m) => m.query(insert))).rejects.toThrow(/security_event_kind_format/);
  });
});
