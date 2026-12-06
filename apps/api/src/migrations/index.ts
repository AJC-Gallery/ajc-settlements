import { RlsHelper1794355200000 } from "./1794355200000-rls-helper.js";
import { IdentityPersonAndCodes1796169600000 } from "./1796169600000-identity-person-and-codes.js";
import { IdentitySessionsAndLogs1796256000000 } from "./1796256000000-identity-sessions-and-logs.js";

/** Every migration, oldest first. Register a new one here: a test fails if a file is missing. */
export const MIGRATIONS = [RlsHelper1794355200000, IdentityPersonAndCodes1796169600000, IdentitySessionsAndLogs1796256000000];