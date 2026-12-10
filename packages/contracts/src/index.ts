/** Shared constants and request and response types. Nothing else lives here. */
export const API_PREFIX = "/api/v1";

export { ERROR_CODES } from "./errors.js";
export type {
  ApiErrorBody,
  ErrorCode,
  FieldError,
  MissingPermissionBody,
  MissingPermissionDetails,
  PlainErrorBody,
  ValidationFailedBody,
  ValidationFailedDetails,
} from "./errors.js";
export type { FieldConstraint, FieldConstraintName } from "./constraints.js";
export { ERROR_HTTP_STATUS } from "./error-status.js";
export { DEFAULT_PAGE_SIZE, MAX_PAGE_LIMIT } from "./pagination.js";
export type { PageQuery, PageResponse } from "./pagination.js";
export {
  IDEMPOTENCY_KEY_HEADER,
  IDEMPOTENCY_KEY_MAX_LENGTH,
  IDEMPOTENCY_KEY_MIN_LENGTH,
  IDEMPOTENCY_KEY_PATTERN,
} from "./idempotency.js";
export type { HealthLiveResponse, HealthReadyResponse } from "./health.js";
export { LOCALES } from "./locale.js";
export type { Locale } from "./locale.js";
export {
  AUTH_PATHS,
  EMAIL_CODE_LENGTH,
  EMAIL_CODE_PATTERN,
  EMAIL_CODE_RESEND_WAIT_SECONDS,
  EMAIL_MAX_LENGTH,
  ME_PATH,
  NAME_MAX_LENGTH,
  NAME_MIN_LENGTH,
  NO_REFRESH_AUTH_PATHS,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  RECOVERY_TOKEN_LENGTH,
  RECOVERY_TOKEN_PATTERN,
  SIGN_OUT_SCOPES,
} from "./auth.js";
export type {
  CheckEmailResponse,
  MeResponse,
  PasswordRecoveryConfirmRequest,
  PasswordRecoveryConfirmResponse,
  PasswordRecoveryRequest,
  Person,
  ResendCodeRequest,
  SignInRequest,
  SignInResponse,
  SignOutRequest,
  SignOutScope,
  SignUpRequest,
  VerifyEmailRequest,
  VerifyEmailResponse,
} from "./auth.js";
