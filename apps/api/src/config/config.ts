import { Secret } from "../common/secret.js";

/**
 * The only reader of process.env in the API (S-07, P-08). Everything else receives a
 * validated AppConfig, so a bad deploy fails at boot and never at the first request.
 */
export const NODE_ENVS = ["development", "test", "production"] as const;
export const LOG_LEVELS = ["debug", "info", "warn", "error"] as const;

export type NodeEnv = (typeof NODE_ENVS)[number];
export type LogLevel = (typeof LOG_LEVELS)[number];
export type EnvSource = Readonly<Record<string, string | undefined>>;

export interface AppConfig {
  readonly nodeEnv: NodeEnv;
  readonly port: number;
  readonly allowedOrigins: readonly string[];
  readonly trustProxyHops: number;
  readonly logLevel: LogLevel;
  /** Application-role connection string. A secret: never log it. */
  readonly databaseUrl: string;
  readonly dbPoolMax: number;
  /** Keys the hash of the six-digit email codes. A Secret: it prints as [redacted]; read it with reveal(). */
  readonly emailCodeSecret: Secret;
  /** Keys the hashes of emails and addresses in the counters and the security log. A Secret. */
  readonly counterHashSecret: Secret;
  /** The build's git commit, or "unknown" when the host does not provide one. */
  readonly commit: string;
}

const PORT_MIN = 1;
const PORT_MAX = 65_535;
const TRUST_PROXY_HOPS_MIN = 0;
const TRUST_PROXY_HOPS_MAX = 10;
const DB_POOL_MAX_MIN = 1;
const DB_POOL_MAX_MAX = 50;
const SECRET_MIN_LENGTH = 32;
/** Every throwaway secret in .env.example contains this, so a deployed API can refuse a copied example. */
const PLACEHOLDER_MARKER = "local-example-only";
const DEFAULT_LOG_LEVEL: LogLevel = "info";
const UNKNOWN_COMMIT = "unknown";

/** Every problem found, so one failed boot shows the whole list. */
export class ConfigError extends Error {
  readonly issues: readonly string[];

  constructor(issues: readonly string[]) {
    super(`Invalid API configuration:\n${issues.map((issue) => `  - ${issue}`).join("\n")}`);
    this.name = "ConfigError";
    this.issues = issues;
  }
}

type Parsed<T> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly issue: string };

const ok = <T>(value: T): Parsed<T> => ({ ok: true, value });
const fail = (issue: string): Parsed<never> => ({ ok: false, issue });
const issuesOf = (result: Parsed<unknown>): string[] => (result.ok ? [] : [result.issue]);
const present = (raw: string | undefined): string | undefined =>
  raw === undefined || raw.trim() === "" ? undefined : raw;

/** Only called once every result is known to be ok. */
function need<T>(result: Parsed<T>): T {
  if (!result.ok) throw new Error("the configuration was used before it was checked");
  return result.value;
}

function parseOneOf<T extends string>(
  name: string,
  raw: string | undefined,
  allowed: readonly T[],
): Parsed<T> {
  const found = allowed.find((candidate) => candidate === raw);
  return found === undefined ? fail(`${name} must be one of: ${allowed.join(", ")}`) : ok(found);
}

function parseInteger(name: string, raw: string | undefined, min: number, max: number): Parsed<number> {
  const text = present(raw);
  if (text === undefined) return fail(`${name} is required`);
  const value = Number(text);
  if (!/^\d+$/.test(text) || value < min || value > max) {
    return fail(`${name} must be a whole number from ${min} to ${max}`);
  }
  return ok(value);
}

/** The value is never echoed in an error: a connection string holds a password. */
function parseDatabaseUrl(raw: string | undefined): Parsed<string> {
  const text = present(raw);
  if (text === undefined) return fail("DATABASE_URL is required");
  try {
    const url = new URL(text);
    const isPostgres = url.protocol === "postgres:" || url.protocol === "postgresql:";
    if (isPostgres && url.hostname !== "" && url.pathname.length > 1) return ok(text);
  } catch {
    // fall through to the single generic message below
  }
  return fail("DATABASE_URL must be a postgres:// or postgresql:// URL with a host and a database name");
}

/** An origin is scheme, host and optional port: no path, no trailing slash, no credentials. */
function isOrigin(entry: string): boolean {
  try {
    const url = new URL(entry);
    return (url.protocol === "http:" || url.protocol === "https:") && url.origin === entry;
  } catch {
    return false;
  }
}

function parseOrigins(raw: string | undefined): Parsed<readonly string[]> {
  const text = present(raw);
  if (text === undefined) return fail("ALLOWED_ORIGINS is required (comma-separated origins)");
  const entries = text.split(",").map((entry) => entry.trim());
  const invalid = entries.filter((entry) => !isOrigin(entry));
  if (invalid.length > 0) {
    const shown = invalid.map((entry) => JSON.stringify(entry)).join(", ");
    return fail(`ALLOWED_ORIGINS must list origins like https://app.example.com (invalid: ${shown})`);
  }
  return ok([...new Set(entries)]);
}

/** Surrounding whitespace is ignored, so a pasted newline cannot change a secret. The value is never echoed. */
function parseSecret(name: string, raw: string | undefined): Parsed<string> {
  const text = present(raw)?.trim();
  if (text === undefined) return fail(`${name} is required`);
  if (text.length < SECRET_MIN_LENGTH) return fail(`${name} must be at least ${SECRET_MIN_LENGTH} characters`);
  return ok(text);
}

interface SecretsResult {
  readonly emailCode: Parsed<string>;
  readonly counterHash: Parsed<string>;
  /** Rules that look at both secrets, or at the environment too. */
  readonly crossIssues: readonly string[];
}

function parseSecrets(source: EnvSource, nodeEnv: Parsed<NodeEnv>): SecretsResult {
  const emailCode = parseSecret("EMAIL_CODE_SECRET", source["EMAIL_CODE_SECRET"]);
  const counterHash = parseSecret("COUNTER_HASH_SECRET", source["COUNTER_HASH_SECRET"]);
  const crossIssues: string[] = [];
  if (emailCode.ok && counterHash.ok && emailCode.value === counterHash.value) {
    crossIssues.push("EMAIL_CODE_SECRET and COUNTER_HASH_SECRET must be different from each other");
  }
  const isDeployed = nodeEnv.ok && nodeEnv.value === "production";
  const named = [
    ["EMAIL_CODE_SECRET", emailCode],
    ["COUNTER_HASH_SECRET", counterHash],
  ] as const;
  for (const [name, result] of named) {
    if (isDeployed && result.ok && result.value.includes(PLACEHOLDER_MARKER)) {
      crossIssues.push(`${name} is an example value and must not be used in a deployed environment`);
    }
  }
  return { emailCode, counterHash, crossIssues };
}

export function parseConfig(source: EnvSource): AppConfig {
  const nodeEnv = parseOneOf("NODE_ENV", source["NODE_ENV"], NODE_ENVS);
  const port = parseInteger("PORT", source["PORT"], PORT_MIN, PORT_MAX);
  const origins = parseOrigins(source["ALLOWED_ORIGINS"]);
  const hops = parseInteger(
    "TRUST_PROXY_HOPS",
    source["TRUST_PROXY_HOPS"],
    TRUST_PROXY_HOPS_MIN,
    TRUST_PROXY_HOPS_MAX,
  );
  const databaseUrl = parseDatabaseUrl(source["DATABASE_URL"]);
  const poolMax = parseInteger("DB_POOL_MAX", source["DB_POOL_MAX"], DB_POOL_MAX_MIN, DB_POOL_MAX_MAX);
  const logLevel =
    source["LOG_LEVEL"] === undefined
      ? ok<LogLevel>(DEFAULT_LOG_LEVEL)
      : parseOneOf("LOG_LEVEL", source["LOG_LEVEL"], LOG_LEVELS);
  const secrets = parseSecrets(source, nodeEnv);

  const checked = [nodeEnv, port, origins, hops, databaseUrl, poolMax, logLevel];
  const issues = [
    ...checked.flatMap(issuesOf),
    ...issuesOf(secrets.emailCode),
    ...issuesOf(secrets.counterHash),
    ...secrets.crossIssues,
  ];
  if (issues.length > 0) throw new ConfigError(issues);

  return {
    nodeEnv: need(nodeEnv),
    port: need(port),
    allowedOrigins: need(origins),
    trustProxyHops: need(hops),
    logLevel: need(logLevel),
    databaseUrl: need(databaseUrl),
    dbPoolMax: need(poolMax),
    emailCodeSecret: new Secret(need(secrets.emailCode)),
    counterHashSecret: new Secret(need(secrets.counterHash)),
    commit: present(source["RENDER_GIT_COMMIT"]) ?? UNKNOWN_COMMIT,
  };
}

/** Reads the real environment. Called once, at boot. */
export function loadConfig(): AppConfig {
  return parseConfig(process.env);
}

/** For the database tests, which need only the application-role URL. Still the one reader of process.env. */
export function loadDatabaseUrl(source: EnvSource = process.env): string {
  const url = parseDatabaseUrl(source["DATABASE_URL"]);
  if (!url.ok) throw new ConfigError([url.issue]);
  return url.value;
}
