import type { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Why: identity needs sessions, an append-only security log, database-backed failure counters and a
 * store for idempotent answers (proposal I-1, P-1 choices 7 to 11 and 15, A-2, A-3). None of these
 * tables belongs to a world, so none has world_id or row-level security.
 * Shape: tokens are kept only as 32-byte hashes. security_event kinds and auth_counter kinds are
 * checked for format here and listed in code, so a new kind needs no migration. Limits that are policy
 * (lifetimes, lockout steps) are constants in code, not CHECKs.
 * Rights: ajc_app gets SELECT and INSERT on security_event and nothing else, so the log cannot be
 * edited or deleted (F-12). session: SELECT, INSERT, UPDATE. auth_counter: also DELETE, because stale
 * counters are cleared. idempotency_key: SELECT, INSERT, DELETE and no UPDATE, so a stored answer never
 * changes. PUBLIC gets nothing. Foreign keys are ON DELETE RESTRICT (F-13).
 * Rollback: down() drops the four tables. Rollout: expand only (S-11).
 */
export class IdentitySessionsAndLogs1796256000000 implements MigrationInterface {
  name = "IdentitySessionsAndLogs1796256000000";

  async up(queryRunner: QueryRunner): Promise<void> {
    await createSession(queryRunner);
    await createSecurityEvent(queryRunner);
    await createAuthCounter(queryRunner);
    await createIdempotencyKey(queryRunner);
    await grantRights(queryRunner);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query("DROP TABLE idempotency_key");
    await queryRunner.query("DROP TABLE auth_counter");
    await queryRunner.query("DROP TABLE security_event");
    await queryRunner.query("DROP TABLE session");
  }
}

async function createSession(queryRunner: QueryRunner): Promise<void> {
  await queryRunner.query(`
    CREATE TABLE session (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      person_id uuid NOT NULL REFERENCES person (id) ON DELETE RESTRICT,
      access_sha256 bytea NOT NULL,
      access_expires_at timestamptz NOT NULL,
      refresh_sha256 bytea NOT NULL,
      previous_refresh_sha256 bytea,
      rotated_at timestamptz,
      created_at timestamptz NOT NULL DEFAULT now(),
      last_used_at timestamptz NOT NULL DEFAULT now(),
      idle_expires_at timestamptz NOT NULL,
      absolute_expires_at timestamptz NOT NULL,
      revoked_at timestamptz,
      revoked_reason text,
      CONSTRAINT session_access_hash_length CHECK (octet_length(access_sha256) = 32),
      CONSTRAINT session_refresh_hash_length CHECK (octet_length(refresh_sha256) = 32),
      CONSTRAINT session_previous_hash_length CHECK (
        previous_refresh_sha256 IS NULL OR octet_length(previous_refresh_sha256) = 32),
      CONSTRAINT session_rotation_pair CHECK ((previous_refresh_sha256 IS NULL) = (rotated_at IS NULL)),
      CONSTRAINT session_absolute_after_created CHECK (absolute_expires_at > created_at),
      CONSTRAINT session_revoked_pair CHECK ((revoked_at IS NULL) = (revoked_reason IS NULL)),
      CONSTRAINT session_revoked_reason_known CHECK (revoked_reason IS NULL OR revoked_reason IN (
        'sign_out', 'sign_out_all', 'reuse_detected', 'password_reset', 'retired'))
    )`);
  await queryRunner.query("CREATE INDEX session_by_person ON session (person_id)");
}

async function createSecurityEvent(queryRunner: QueryRunner): Promise<void> {
  await queryRunner.query(`
    CREATE TABLE security_event (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      occurred_at timestamptz NOT NULL DEFAULT now(),
      kind text NOT NULL,
      person_id uuid REFERENCES person (id) ON DELETE RESTRICT,
      request_id text NOT NULL,
      address_hmac bytea,
      detail jsonb NOT NULL DEFAULT '{}'::jsonb,
      CONSTRAINT security_event_kind_format CHECK (kind ~ '^[a-z][a-z_]{1,63}$'),
      CONSTRAINT security_event_request_id_length CHECK (char_length(request_id) BETWEEN 1 AND 64),
      CONSTRAINT security_event_address_hash_length CHECK (address_hmac IS NULL OR octet_length(address_hmac) = 32),
      CONSTRAINT security_event_detail_is_object CHECK (jsonb_typeof(detail) = 'object'),
      CONSTRAINT security_event_detail_size CHECK (char_length(detail::text) <= 2048)
    )`);
  await queryRunner.query(
    "CREATE INDEX security_event_by_person ON security_event (person_id, occurred_at) WHERE person_id IS NOT NULL",
  );
}

async function createAuthCounter(queryRunner: QueryRunner): Promise<void> {
  await queryRunner.query(`
    CREATE TABLE auth_counter (
      kind text NOT NULL,
      key_hash bytea NOT NULL,
      hits integer NOT NULL DEFAULT 0,
      window_started_at timestamptz NOT NULL DEFAULT now(),
      last_hit_at timestamptz NOT NULL DEFAULT now(),
      blocked_until timestamptz,
      PRIMARY KEY (kind, key_hash),
      CONSTRAINT auth_counter_kind_format CHECK (kind ~ '^[a-z][a-z_]{1,63}$'),
      CONSTRAINT auth_counter_key_hash_length CHECK (octet_length(key_hash) = 32),
      CONSTRAINT auth_counter_hits_not_negative CHECK (hits >= 0),
      CONSTRAINT auth_counter_last_hit_after_window CHECK (last_hit_at >= window_started_at)
    )`);
}

async function createIdempotencyKey(queryRunner: QueryRunner): Promise<void> {
  await queryRunner.query(`
    CREATE TABLE idempotency_key (
      endpoint text NOT NULL,
      key text NOT NULL,
      request_sha256 bytea NOT NULL,
      response_status smallint NOT NULL,
      response_body jsonb NOT NULL,
      created_at timestamptz NOT NULL DEFAULT now(),
      expires_at timestamptz NOT NULL,
      PRIMARY KEY (endpoint, key),
      CONSTRAINT idempotency_key_endpoint_length CHECK (char_length(endpoint) BETWEEN 1 AND 100),
      CONSTRAINT idempotency_key_key_length CHECK (char_length(key) BETWEEN 16 AND 128),
      CONSTRAINT idempotency_key_request_hash_length CHECK (octet_length(request_sha256) = 32),
      CONSTRAINT idempotency_key_status_range CHECK (response_status BETWEEN 200 AND 599),
      CONSTRAINT idempotency_key_body_is_object CHECK (jsonb_typeof(response_body) = 'object'),
      CONSTRAINT idempotency_key_expires_after_created CHECK (expires_at > created_at)
    )`);
  await queryRunner.query("CREATE INDEX idempotency_key_by_expiry ON idempotency_key (expires_at)");
}

async function grantRights(queryRunner: QueryRunner): Promise<void> {
  await queryRunner.query("REVOKE ALL ON TABLE session, security_event, auth_counter, idempotency_key FROM PUBLIC");
  await queryRunner.query("GRANT SELECT, INSERT, UPDATE ON TABLE session TO ajc_app");
  await queryRunner.query("GRANT SELECT, INSERT ON TABLE security_event TO ajc_app");
  await queryRunner.query("GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE auth_counter TO ajc_app");
  await queryRunner.query("GRANT SELECT, INSERT, DELETE ON TABLE idempotency_key TO ajc_app");
}
