import type { Locale } from "./locale.js";

/**
 * The sign-up, sign-in and recovery contract (C-005, proposal P-2). Types and constants only.
 *
 * Paths are relative to the API prefix (/api/v1). Tokens travel only in HttpOnly cookies and never in a
 * body, so the web sends credentials with every call and cannot read a token. Every state-changing
 * call must come from the browser with the page's Origin; server code in the web app must not issue
 * POSTs on a person's behalf. Every 429 carries Retry-After in whole seconds, never less than 1.
 * Sign-up, verify, resend, recovery request and recovery confirm require an Idempotency-Key header.
 */
export const AUTH_PATHS = {
  signUp: "/auth/sign-up",
  verifyEmail: "/auth/email/verify",
  resendCode: "/auth/email/resend",
  signIn: "/auth/sign-in",
  signOut: "/auth/sign-out",
  refresh: "/auth/refresh",
  recoveryRequest: "/auth/recovery/request",
  recoveryConfirm: "/auth/recovery/confirm",
} as const;

export const ME_PATH = "/me";

/** A 401 from these two paths is never answered with a refresh: a wrong password is a wrong password. */
export const NO_REFRESH_AUTH_PATHS = [AUTH_PATHS.signIn, AUTH_PATHS.refresh] as const;

/** Name: 1 to 100 characters after trimming, counted in Unicode code points. */
export const NAME_MIN_LENGTH = 1;
export const NAME_MAX_LENGTH = 100;
export const EMAIL_MAX_LENGTH = 254;
/** Password: counted in Unicode code points, any characters allowed, no composition rules (P-1 choice 5). */
export const PASSWORD_MIN_LENGTH = 15;
export const PASSWORD_MAX_LENGTH = 128;
export const EMAIL_CODE_LENGTH = 6;
/** The code is exactly six digits. A pattern string, so both sides can build their own RegExp from it. */
export const EMAIL_CODE_PATTERN = "^[0-9]{6}$";
/** The recovery token is 32 random bytes written as 43 URL-safe characters. */
export const RECOVERY_TOKEN_LENGTH = 43;
export const RECOVERY_TOKEN_PATTERN = "^[A-Za-z0-9_-]{43}$";
/**
 * Seconds before a new email code can be requested (P-1 choice 4, P-2 amendment). The web starts its
 * countdown when the sign-up or resend answer arrives, so its wait ends after the server's. A 429 from
 * resend carries the server's own number, which replaces the countdown.
 */
export const EMAIL_CODE_RESEND_WAIT_SECONDS = 60;

/** A person as the API shows them. Only people who confirmed their email can sign in. */
export interface Person {
  readonly id: string;
  readonly name: string;
  readonly email: string;
  readonly locale: Locale;
}

/** Sign-up, resend and recovery request answer the same 202 for every email, known or not. */
export interface CheckEmailResponse {
  readonly status: "check_email";
}

export interface SignUpRequest {
  readonly name: string;
  readonly email: string;
  readonly password: string;
  readonly locale: Locale;
}

/** Wrong, expired, used and unknown codes all answer CODE_INVALID. A correct code does not sign the person in. */
export interface VerifyEmailRequest {
  readonly email: string;
  readonly code: string;
}

export interface VerifyEmailResponse {
  readonly status: "verified";
}

export interface ResendCodeRequest {
  readonly email: string;
}

/** Wrong password, unknown email, retired person and too-short password all answer the same 401. */
export interface SignInRequest {
  readonly email: string;
  readonly password: string;
}

/** The two cookies arrive with this answer. */
export interface SignInResponse {
  readonly person: Person;
}

export const SIGN_OUT_SCOPES = ["device", "all"] as const;
export type SignOutScope = (typeof SIGN_OUT_SCOPES)[number];

/** `scope` defaults to "device". The answer is 204 and the cookies are cleared. */
export interface SignOutRequest {
  readonly scope?: SignOutScope;
}

/** GET /me: the person only. Worlds are listed by their own endpoint. */
export interface MeResponse {
  readonly person: Person;
}

export interface PasswordRecoveryRequest {
  readonly email: string;
}

/** The token comes from the emailed link's fragment and goes in the body, never in a URL. */
export interface PasswordRecoveryConfirmRequest {
  readonly token: string;
  readonly password: string;
}

/** Every session is revoked and the person is not signed in; they sign in with the new password. */
export interface PasswordRecoveryConfirmResponse {
  readonly status: "password_changed";
}
