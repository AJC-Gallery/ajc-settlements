import { randomUUID } from "node:crypto";
import type { EntityManager } from "typeorm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { loadDatabaseUrl } from "../src/config/config.js";
import { Database } from "../src/platform/database.js";
import { loadMigratorUrl, migrateUp } from "../src/platform/migrator.js";
import { newPerson, rolledBack } from "./support/rolled-back.js";

const HEX_32 = "ab".repeat(32);
let migrator: Database;
let app: Database;

interface SessionFields {
  readonly accessHex?: string;
  readonly refreshHex?: string;
  readonly previousHex?: string;
  readonly rotated?: boolean;
  readonly absoluteSeconds?: number;
  readonly revoked?: boolean;
  readonly revokedReason?: string;
}

function newSession(m: EntityManager, personId: string, f: SessionFields = {}): Promise<unknown> {
  return m.query(
    `INSERT INTO session (person_id, access_sha256, access_expires_at, refresh_sha256, previous_refresh_sha256,
       rotated_at, idle_expires_at, absolute_expires_at, revoked_at, revoked_reason)
     VALUES ($1, decode($2, 'hex'), now() + interval '15 minutes', decode($3, 'hex'), decode($4, 'hex'),
       CASE WHEN $5::boolean THEN now() END, now() + interval '14 days', now() + make_interval(secs => $6),
       CASE WHEN $7::boolean THEN now() END, $8)`,
    [personId, f.accessHex ?? HEX_32, f.refreshHex ?? HEX_32, f.previousHex ?? null, f.rotated ?? false,
      f.absoluteSeconds ?? 5_184_000, f.revoked ?? false, f.revokedReason ?? null],
  );
}

interface EventFields {
  readonly kind?: string;
  readonly requestId?: string;
  readonly addressHex?: string;
  readonly detail?: string;
}

function newEvent(m: EntityManager, personId: string | null, f: EventFields = {}): Promise<unknown> {
  return m.query(
    `INSERT INTO security_event (kind, person_id, request_id, address_hmac, detail)
     VALUES ($1, $2, $3, decode($4, 'hex'), $5::jsonb)`,
    [f.kind ?? "sign_in_failed", personId, f.requestId ?? "req-1", f.addressHex ?? null, f.detail ?? "{}"],
  );
}

interface CounterFields {
  readonly kind?: string;
  readonly keyHex?: string;
  readonly hits?: number;
  readonly lastHitBeforeWindow?: boolean;
}

function newCounter(m: EntityManager, f: CounterFields = {}): Promise<unknown> {
  return m.query(
    `INSERT INTO auth_counter (kind, key_hash, hits, window_started_at, last_hit_at)
     VALUES ($1, decode($2, 'hex'), $3, now(), CASE WHEN $4::boolean THEN now() - interval '1 minute' ELSE now() END)`,
    [f.kind ?? "sign_in_account", f.keyHex ?? HEX_32, f.hits ?? 1, f.lastHitBeforeWindow ?? false],
  );
}

interface KeyFields {
  readonly key?: string;
  readonly hashHex?: string;
  readonly status?: number;
  readonly body?: string;
  readonly lifetimeSeconds?: number;
}

function newKey(m: EntityManager, f: KeyFields = {}): Promise<unknown> {
  return m.query(
    `INSERT INTO idempotency_key (endpoint, key, request_sha256, response_status, response_body, expires_at)
     VALUES ('POST /auth/sign-up', $1, decode($2, 'hex'), $3, $4::jsonb, now() + make_interval(secs => $5))`,
    [f.key ?? "k".repeat(16), f.hashHex ?? HEX_32, f.status ?? 202, f.body ?? "{}", f.lifetimeSeconds ?? 86_400],
  );
}

beforeAll(async () => {
  await migrateUp(loadMigratorUrl());
  migrator = new Database({ databaseUrl: loadMigratorUrl(), dbPoolMax: 1 });
  app = new Database({ databaseUrl: loadDatabaseUrl(), dbPoolMax: 1 });
});

afterAll(async () => {
  await migrator.close();
  await app.close();
});

describe("identity tables: session", () => {
  it("stores an active session and a revoked one", async () => {
    await expect(
      rolledBack(migrator, async (m) => {
        const id = await newPerson(m);
        await newSession(m, id);
        await newSession(m, id, { previousHex: HEX_32, rotated: true, revoked: true, revokedReason: "sign_out" });
      }),
    ).resolves.toBeUndefined();
  });

  it.each<[string, SessionFields, RegExp]>([
    ["an access hash that is not 32 bytes", { accessHex: "abcd" }, /session_access_hash_length/],
    ["a refresh hash that is not 32 bytes", { refreshHex: "abcd" }, /session_refresh_hash_length/],
    ["a previous hash that is not 32 bytes", { previousHex: "abcd", rotated: true }, /session_previous_hash_length/],
    ["a previous hash without a rotation time", { previousHex: HEX_32 }, /session_rotation_pair/],
    ["a rotation time without a previous hash", { rotated: true }, /session_rotation_pair/],
    ["an absolute expiry that is not after creation", { absoluteSeconds: 0 }, /session_absolute_after_created/],
    ["a revocation time without a reason", { revoked: true }, /session_revoked_pair/],
    ["a revocation reason without a time", { revokedReason: "sign_out" }, /session_revoked_pair/],
    ["an unknown revocation reason", { revoked: true, revokedReason: "lost" }, /session_revoked_reason_known/],
  ])("refuses %s", async (_label, fields, message) => {
    await expect(rolledBack(migrator, async (m) => newSession(m, await newPerson(m), fields))).rejects.toThrow(message);
  });

  it("refuses a session for nobody, and refuses to delete a person who has one", async () => {
    await expect(rolledBack(migrator, (m) => newSession(m, randomUUID()))).rejects.toThrow(/foreign key/);
    await expect(
      rolledBack(migrator, async (m) => {
        const id = await newPerson(m);
        await newSession(m, id);
        await m.query("DELETE FROM person WHERE id = $1", [id]);
      }),
    ).rejects.toThrow(/foreign key/);
  });
});

describe("identity tables: security_event", () => {
  it("stores an event with no person, as for an unknown email", async () => {
    await expect(rolledBack(migrator, (m) => newEvent(m, null))).resolves.toBeDefined();
  });

  it.each<[string, EventFields, RegExp]>([
    ["a kind that is not lower-case words", { kind: "Sign In!" }, /security_event_kind_format/],
    ["an empty request id", { requestId: "" }, /security_event_request_id_length/],
    ["an address hash that is not 32 bytes", { addressHex: "abcd" }, /security_event_address_hash_length/],
    ["detail that is not an object", { detail: "[1]" }, /security_event_detail_is_object/],
    ["detail over 2,048 characters", { detail: JSON.stringify({ x: "a".repeat(2_100) }) }, /security_event_detail_size/],
  ])("refuses %s", async (_label, fields, message) => {
    await expect(rolledBack(migrator, (m) => newEvent(m, null, fields))).rejects.toThrow(message);
  });

  it("refuses an event for a person who does not exist", async () => {
    await expect(rolledBack(migrator, (m) => newEvent(m, randomUUID()))).rejects.toThrow(/foreign key/);
  });
});

describe("identity tables: auth_counter and idempotency_key", () => {
  it.each<[string, CounterFields, RegExp]>([
    ["negative hits", { hits: -1 }, /auth_counter_hits_not_negative/],
    ["a key hash that is not 32 bytes", { keyHex: "abcd" }, /auth_counter_key_hash_length/],
    ["a counter kind that is not lower-case words", { kind: "Bad Kind" }, /auth_counter_kind_format/],
    ["a last hit before the window started", { lastHitBeforeWindow: true }, /auth_counter_last_hit_after_window/],
  ])("refuses %s", async (_label, fields, message) => {
    await expect(rolledBack(migrator, (m) => newCounter(m, fields))).rejects.toThrow(message);
  });

  it("refuses a second counter with the same kind and key", async () => {
    await expect(rolledBack(migrator, async (m) => { await newCounter(m); await newCounter(m); })).rejects.toThrow(/duplicate key/);
  });

  it.each<[string, KeyFields, RegExp]>([
    ["a key shorter than 16 characters", { key: "short" }, /idempotency_key_key_length/],
    ["a request hash that is not 32 bytes", { hashHex: "abcd" }, /idempotency_key_request_hash_length/],
    ["a stored status outside 200 to 599", { status: 99 }, /idempotency_key_status_range/],
    ["a stored answer that is not an object", { body: "[]" }, /idempotency_key_body_is_object/],
    ["an expiry that is not after creation", { lifetimeSeconds: 0 }, /idempotency_key_expires_after_created/],
  ])("refuses %s", async (_label, fields, message) => {
    await expect(rolledBack(migrator, (m) => newKey(m, fields))).rejects.toThrow(message);
  });

  it("refuses a second answer for the same endpoint and key", async () => {
    await expect(rolledBack(migrator, async (m) => { await newKey(m); await newKey(m); })).rejects.toThrow(/duplicate key/);
  });
});

describe("rights of the application role on the new tables", () => {
  it("lets ajc_app insert and read the security log, a counter and a stored answer", async () => {
    const rows = await rolledBack(app, async (m) => {
      await newEvent(m, null);
      await newCounter(m);
      await newKey(m);
      return m.query("SELECT (SELECT count(*) FROM security_event)::int AS events");
    });
    expect(rows).toHaveLength(1);
  });

  it("lets ajc_app update and delete a counter, and delete a stored answer", async () => {
    await expect(
      rolledBack(app, async (m) => {
        await newCounter(m);
        await m.query("UPDATE auth_counter SET hits = hits + 1");
        await m.query("DELETE FROM auth_counter");
        await newKey(m);
        await m.query("DELETE FROM idempotency_key");
      }),
    ).resolves.toBeUndefined();
  });

  it.each([
    "UPDATE security_event SET request_id = 'x'",
    "DELETE FROM security_event",
    "UPDATE idempotency_key SET response_status = 200",
    "DELETE FROM session",
  ])("refuses ajc_app the statement %s", async (statement) => {
    await expect(rolledBack(app, (m) => m.query(statement))).rejects.toThrow(/permission denied/);
  });
});
