import type { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Why: identity needs somewhere to keep people, their passwords, the codes that confirm an email
 * and the links that reset a password (proposal I-1, choices 5 and 6; P-1). These tables belong to
 * no world, so none has world_id and none needs row-level security (Protocol, world boundary).
 * Shape: a person may exist before confirming (name and email_verified_at empty), and a CHECK
 * keeps a confirmed person from having no name. Several live codes per person may coexist, so no
 * unique index limits them; the cap is a rule in code. A closed code keeps no pending name or
 * password hash: the service clears both in the transaction that closes it. Limits that are policy
 * (attempt counts, lifetimes) are constants in code, not CHECKs, so changing one needs no migration.
 * Rights: ajc_app gets SELECT, INSERT and UPDATE on these tables and no DELETE, because people are
 * retired and never deleted (F-13). PUBLIC gets nothing. Foreign keys are ON DELETE RESTRICT.
 * Rollback: down() drops the four tables, children first. Nothing else depends on them yet.
 * Rollout: expand only (S-11). It adds four tables and removes nothing.
 */
export class IdentityPersonAndCodes1796169600000 implements MigrationInterface {
  name = "IdentityPersonAndCodes1796169600000";

  async up(queryRunner: QueryRunner): Promise<void> {
    await createPerson(queryRunner);
    await createCredential(queryRunner);
    await createEmailVerificationCode(queryRunner);
    await createPasswordResetToken(queryRunner);
    await grantRights(queryRunner);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query("DROP TABLE password_reset_token");
    await queryRunner.query("DROP TABLE email_verification_code");
    await queryRunner.query("DROP TABLE credential");
    await queryRunner.query("DROP TABLE person");
  }
}

async function createPerson(queryRunner: QueryRunner): Promise<void> {
  await queryRunner.query(`
    CREATE TABLE person (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      email text NOT NULL,
      email_normalised text NOT NULL,
      name text,
      locale text NOT NULL,
      email_verified_at timestamptz,
      retired_at timestamptz,
      retired_reason text,
      created_at timestamptz NOT NULL DEFAULT now(),
      CONSTRAINT person_email_normalised_unique UNIQUE (email_normalised),
      CONSTRAINT person_email_length CHECK (
        char_length(email) BETWEEN 3 AND 254 AND char_length(email_normalised) BETWEEN 3 AND 254),
      CONSTRAINT person_name_length CHECK (name IS NULL OR char_length(name) BETWEEN 1 AND 100),
      CONSTRAINT person_locale_known CHECK (locale IN ('en', 'fr')),
      CONSTRAINT person_confirmed_has_name CHECK (email_verified_at IS NULL OR name IS NOT NULL),
      CONSTRAINT person_retired_pair CHECK ((retired_at IS NULL) = (retired_reason IS NULL)),
      CONSTRAINT person_retired_reason_known CHECK (
        retired_reason IS NULL OR retired_reason IN ('abuse', 'owner_request', 'other'))
    )`);
}

async function createCredential(queryRunner: QueryRunner): Promise<void> {
  await queryRunner.query(`
    CREATE TABLE credential (
      person_id uuid PRIMARY KEY REFERENCES person (id) ON DELETE RESTRICT,
      password_hash text NOT NULL,
      changed_at timestamptz NOT NULL DEFAULT now(),
      CONSTRAINT credential_hash_is_argon2id CHECK (
        password_hash LIKE '$argon2id$%' AND char_length(password_hash) <= 255)
    )`);
}

async function createEmailVerificationCode(queryRunner: QueryRunner): Promise<void> {
  await queryRunner.query(`
    CREATE TABLE email_verification_code (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      person_id uuid NOT NULL REFERENCES person (id) ON DELETE RESTRICT,
      purpose text NOT NULL,
      code_hmac bytea NOT NULL,
      pending_name text,
      pending_password_hash text,
      created_at timestamptz NOT NULL DEFAULT now(),
      expires_at timestamptz NOT NULL,
      attempts integer NOT NULL DEFAULT 0,
      closed_at timestamptz,
      closed_reason text,
      CONSTRAINT email_verification_code_purpose_known CHECK (purpose IN ('sign_up', 'claim')),
      CONSTRAINT email_verification_code_hmac_length CHECK (octet_length(code_hmac) = 32),
      CONSTRAINT email_verification_code_expires_after_created CHECK (expires_at > created_at),
      CONSTRAINT email_verification_code_attempts_not_negative CHECK (attempts >= 0),
      CONSTRAINT email_verification_code_closed_pair CHECK ((closed_at IS NULL) = (closed_reason IS NULL)),
      CONSTRAINT email_verification_code_closed_reason_known CHECK (
        closed_reason IS NULL OR closed_reason IN ('used', 'cancelled')),
      CONSTRAINT email_verification_code_pending_pair CHECK (
        (pending_name IS NULL) = (pending_password_hash IS NULL)),
      CONSTRAINT email_verification_code_closed_has_no_pending CHECK (
        closed_at IS NULL OR (pending_name IS NULL AND pending_password_hash IS NULL)),
      CONSTRAINT email_verification_code_pending_name_length CHECK (
        pending_name IS NULL OR char_length(pending_name) BETWEEN 1 AND 100),
      CONSTRAINT email_verification_code_pending_hash_is_argon2id CHECK (
        pending_password_hash IS NULL
        OR (pending_password_hash LIKE '$argon2id$%' AND char_length(pending_password_hash) <= 255))
    )`);
  await queryRunner.query(
    "CREATE INDEX email_verification_code_live_by_person ON email_verification_code (person_id) WHERE closed_at IS NULL",
  );
}

async function createPasswordResetToken(queryRunner: QueryRunner): Promise<void> {
  await queryRunner.query(`
    CREATE TABLE password_reset_token (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      person_id uuid NOT NULL REFERENCES person (id) ON DELETE RESTRICT,
      token_sha256 bytea NOT NULL,
      created_at timestamptz NOT NULL DEFAULT now(),
      expires_at timestamptz NOT NULL,
      consumed_at timestamptz,
      CONSTRAINT password_reset_token_hash_unique UNIQUE (token_sha256),
      CONSTRAINT password_reset_token_hash_length CHECK (octet_length(token_sha256) = 32),
      CONSTRAINT password_reset_token_expires_after_created CHECK (expires_at > created_at),
      CONSTRAINT password_reset_token_consumed_after_created CHECK (consumed_at IS NULL OR consumed_at >= created_at)
    )`);
  await queryRunner.query("CREATE INDEX password_reset_token_by_person ON password_reset_token (person_id)");
}

async function grantRights(queryRunner: QueryRunner): Promise<void> {
  const tables = "person, credential, email_verification_code, password_reset_token";
  await queryRunner.query(`REVOKE ALL ON TABLE ${tables} FROM PUBLIC`);
  await queryRunner.query(`GRANT SELECT, INSERT, UPDATE ON TABLE ${tables} TO ajc_app`);
}
