import { randomBytes, randomInt } from "node:crypto";

/** Named limits (C-12). Tokens here are 32 bytes; 1,024 stops a mistake from asking for megabytes. */
export const RANDOM_BYTES_MAX = 1_024;
/** The largest bound for int(). Codes need 1,000,000; this is far above that and well inside crypto.randomInt's range. */
export const RANDOM_INT_BOUND_MAX = 2 ** 32;

/**
 * The only source of random values for application code (structure rule 4). Backed by the operating
 * system's secure generator, never a predictable one. A test hands in a fake with known values.
 */
export interface TokenSource {
  /** `length` secure random bytes, a whole number from 1 to RANDOM_BYTES_MAX. */
  bytes(length: number): Buffer;
  /** A uniformly random whole number from 0 up to, but not including, maxExclusive (1 to RANDOM_INT_BOUND_MAX). */
  int(maxExclusive: number): number;
}

/** A programming error, never user input, so a plain RangeError. */
function assertByteLength(length: number): void {
  if (!Number.isInteger(length) || length < 1 || length > RANDOM_BYTES_MAX) {
    throw new RangeError(`length must be a whole number from 1 to ${RANDOM_BYTES_MAX}`);
  }
}

function assertIntBound(maxExclusive: number): void {
  if (!Number.isSafeInteger(maxExclusive) || maxExclusive < 1 || maxExclusive > RANDOM_INT_BOUND_MAX) {
    throw new RangeError(`maxExclusive must be a whole number from 1 to ${RANDOM_INT_BOUND_MAX}`);
  }
}

/** The real source. Only config and platform may touch the random generator. */
export const systemTokenSource: TokenSource = {
  bytes(length) {
    assertByteLength(length);
    return randomBytes(length);
  },
  int(maxExclusive) {
    assertIntBound(maxExclusive);
    return randomInt(maxExclusive);
  },
};
