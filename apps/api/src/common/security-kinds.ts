/**
 * The kinds of security event and of failure counter, in one place. The database checks only the
 * format of a kind (migration 1796256000000), so adding a kind is a change here and needs no
 * migration. A test proves that every kind below passes the database's format rule.
 */

/** Lower-case words joined by underscores, 2 to 64 characters, starting with a letter. Mirrors the database CHECK. */
export const KIND_FORMAT = /^[a-z][a-z_]{1,63}$/;

/** What the security log records (P-1 choice 15, A-1 and A-3). Each is written inside the transaction of its action. */
export const SECURITY_EVENT_KINDS = [
  "sign_up_requested",
  "email_code_sent",
  "email_code_failed",
  "email_verified",
  "sign_in_succeeded",
  "sign_in_failed",
  "sign_out",
  "refresh_reuse_detected",
  "password_reset_requested",
  "password_changed",
  "session_revoked",
  "person_retired",
  "person_reinstated",
  "send_budget_reached",
] as const;
export type SecurityEventKind = (typeof SECURITY_EVENT_KINDS)[number];

/** What the failure counters count (A-3 and the resend limits of P-1 choice 4). */
export const COUNTER_KINDS = [
  "sign_in_account",
  "sign_in_address",
  "code_send_email",
  "code_send_address",
  "code_verify_email",
  "code_verify_address",
  "send_budget_day",
] as const;
export type CounterKind = (typeof COUNTER_KINDS)[number];
