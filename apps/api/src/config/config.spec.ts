import { readFileSync } from "node:fs";
import { format, inspect } from "node:util";
import { describe, expect, it } from "vitest";
import { Secret } from "../common/secret.js";
import { ConfigError, parseConfig, type EnvSource } from "./config.js";

const EMAIL_SECRET = "test-email-code-secret-0123456789abcdef";
const COUNTER_SECRET = "test-counter-hash-secret-0123456789abc";
const EXAMPLE_PLACEHOLDER = "local-example-only-0123456789abcdef0123456789";

const VALID: EnvSource = {
  NODE_ENV: "production",
  PORT: "3100",
  ALLOWED_ORIGINS: "https://app.example.com,http://localhost:3000",
  TRUST_PROXY_HOPS: "1",
  LOG_LEVEL: "warn",
  DATABASE_URL: "postgres://ajc_app:secret-pw@db.example.com:5432/ajc",
  DB_POOL_MAX: "5",
  EMAIL_CODE_SECRET: EMAIL_SECRET,
  COUNTER_HASH_SECRET: COUNTER_SECRET,
};

const withEnv = (patch: EnvSource): EnvSource => ({ ...VALID, ...patch });

function issuesOf(source: EnvSource): readonly string[] {
  try {
    parseConfig(source);
  } catch (error) {
    if (error instanceof ConfigError) return error.issues;
    throw error;
  }
  return [];
}

function parseDotenv(text: string): Record<string, string> {
  const pairs = text
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line !== "" && !line.startsWith("#"))
    .map((line) => [line.slice(0, line.indexOf("=")), line.slice(line.indexOf("=") + 1)] as const);
  return Object.fromEntries(pairs);
}

const readExample = (): Record<string, string> =>
  parseDotenv(readFileSync(new URL("../../.env.example", import.meta.url), "utf8"));

describe("parseConfig", () => {
  it("returns typed values when every variable is valid", () => {
    expect(parseConfig(VALID)).toEqual({
      nodeEnv: "production",
      port: 3100,
      allowedOrigins: ["https://app.example.com", "http://localhost:3000"],
      trustProxyHops: 1,
      logLevel: "warn",
      databaseUrl: "postgres://ajc_app:secret-pw@db.example.com:5432/ajc",
      dbPoolMax: 5,
      emailCodeSecret: expect.any(Secret),
      counterHashSecret: expect.any(Secret),
      commit: "unknown",
    });
  });

  it("reads the commit when RENDER_GIT_COMMIT is set", () => {
    expect(parseConfig(withEnv({ RENDER_GIT_COMMIT: "abc123" })).commit).toBe("abc123");
  });

  it("reports commit as unknown when RENDER_GIT_COMMIT is blank", () => {
    expect(parseConfig(withEnv({ RENDER_GIT_COMMIT: "  " })).commit).toBe("unknown");
  });

  it("defaults LOG_LEVEL to info when it is not set", () => {
    expect(parseConfig(withEnv({ LOG_LEVEL: undefined })).logLevel).toBe("info");
  });

  it("accepts the contents of .env.example", () => {
    expect(parseConfig(readExample()).port).toBe(3100);
  });

  it("removes duplicate origins when the list repeats one", () => {
    const config = parseConfig(withEnv({ ALLOWED_ORIGINS: "https://a.com,https://a.com" }));
    expect(config.allowedOrigins).toEqual(["https://a.com"]);
  });

  it.each([
    "NODE_ENV",
    "PORT",
    "ALLOWED_ORIGINS",
    "TRUST_PROXY_HOPS",
    "DATABASE_URL",
    "DB_POOL_MAX",
    "EMAIL_CODE_SECRET",
    "COUNTER_HASH_SECRET",
  ])("rejects the config when %s is missing", (name) => {
    expect(issuesOf(withEnv({ [name]: undefined }))).toEqual([expect.stringContaining(name)]);
  });

  it.each([
    ["NODE_ENV", "prod"],
    ["NODE_ENV", "Production"],
    ["NODE_ENV", ""],
    ["PORT", "0"],
    ["PORT", "65536"],
    ["PORT", "abc"],
    ["PORT", "3100.5"],
    ["PORT", "-1"],
    ["TRUST_PROXY_HOPS", "true"],
    ["TRUST_PROXY_HOPS", "-1"],
    ["TRUST_PROXY_HOPS", "11"],
    ["TRUST_PROXY_HOPS", "1.5"],
    ["LOG_LEVEL", "verbose"],
    ["LOG_LEVEL", "INFO"],
    ["LOG_LEVEL", ""],
    ["ALLOWED_ORIGINS", "*"],
    ["ALLOWED_ORIGINS", "app.example.com"],
    ["ALLOWED_ORIGINS", "https://app.example.com/"],
    ["ALLOWED_ORIGINS", "https://app.example.com/path"],
    ["ALLOWED_ORIGINS", "ftp://app.example.com"],
    ["ALLOWED_ORIGINS", "https://user:pw@app.example.com"],
    ["ALLOWED_ORIGINS", "https://a.com,"],
    ["DATABASE_URL", "mysql://u:p@h:3306/d"],
    ["DATABASE_URL", "not a url"],
    ["DATABASE_URL", "postgres://u:p@host"],
    ["DB_POOL_MAX", "0"],
    ["DB_POOL_MAX", "51"],
    ["DB_POOL_MAX", "abc"],
    ["EMAIL_CODE_SECRET", "x".repeat(31)],
    ["EMAIL_CODE_SECRET", ""],
    ["COUNTER_HASH_SECRET", "x".repeat(31)],
    ["COUNTER_HASH_SECRET", "   "],
  ])("rejects %s when it is %j", (name, value) => {
    expect(issuesOf(withEnv({ [name]: value }))).toEqual([expect.stringContaining(name)]);
  });

  it("reports every problem in one error when several variables are bad", () => {
    const issues = issuesOf(withEnv({ NODE_ENV: "x", PORT: "0", TRUST_PROXY_HOPS: "true" }));
    expect(issues).toHaveLength(3);
    expect(issues.join("\n")).toMatch(/NODE_ENV[\s\S]*PORT[\s\S]*TRUST_PROXY_HOPS/);
  });

  it("never puts the connection string in an error message", () => {
    const bad = "postgres://ajc_app:hunter2-secret@host";
    const message = issuesOf(withEnv({ DATABASE_URL: bad })).join("\n");
    expect(message).not.toContain("hunter2-secret");
  });
});

describe("the two secrets", () => {
  it("accepts a secret of exactly 32 characters and ignores surrounding whitespace", () => {
    const config = parseConfig(withEnv({ EMAIL_CODE_SECRET: `  ${"a".repeat(32)}\n`, COUNTER_HASH_SECRET: "b".repeat(32) }));
    expect(config.emailCodeSecret.reveal()).toBe("a".repeat(32));
  });

  it("refuses the same value for both secrets, naming both", () => {
    const issues = issuesOf(withEnv({ COUNTER_HASH_SECRET: EMAIL_SECRET }));
    expect(issues).toEqual([expect.stringMatching(/EMAIL_CODE_SECRET and COUNTER_HASH_SECRET must be different/)]);
  });

  it.each(["EMAIL_CODE_SECRET", "COUNTER_HASH_SECRET"])(
    "refuses the example value of %s when NODE_ENV is production",
    (name) => {
      expect(issuesOf(withEnv({ [name]: EXAMPLE_PLACEHOLDER }))).toEqual([expect.stringContaining(name)]);
    },
  );

  it("accepts the example values outside production", () => {
    const patch = { EMAIL_CODE_SECRET: EXAMPLE_PLACEHOLDER, COUNTER_HASH_SECRET: `${EXAMPLE_PLACEHOLDER}-2` };
    expect(issuesOf(withEnv({ NODE_ENV: "development", ...patch }))).toEqual([]);
    expect(issuesOf(withEnv({ NODE_ENV: "test", ...patch }))).toEqual([]);
  });

  it("carries the placeholder marker and the minimum length in every secret of .env.example", () => {
    const example = readExample();
    for (const name of ["EMAIL_CODE_SECRET", "COUNTER_HASH_SECRET"]) {
      expect(example[name], name).toContain("local-example-only");
      expect(example[name]?.length, name).toBeGreaterThanOrEqual(32);
    }
    expect(issuesOf({ ...example, NODE_ENV: "production" })).toEqual([
      expect.stringContaining("EMAIL_CODE_SECRET"),
      expect.stringContaining("COUNTER_HASH_SECRET"),
    ]);
  });

  it("never puts a secret value in any error message", () => {
    const short = "short-hunter2-value";
    const cases = [
      withEnv({ EMAIL_CODE_SECRET: short }),
      withEnv({ COUNTER_HASH_SECRET: EMAIL_SECRET }),
      withEnv({ EMAIL_CODE_SECRET: EXAMPLE_PLACEHOLDER }),
    ];
    const messages = cases.map((source) => issuesOf(source).join("\n")).join("\n");
    for (const value of [short, EMAIL_SECRET, COUNTER_SECRET, EXAMPLE_PLACEHOLDER]) {
      expect(messages).not.toContain(value);
    }
  });

  it("never prints a secret when the config is turned into text", () => {
    const config = parseConfig(VALID);
    const printed = [
      JSON.stringify(config),
      inspect(config, { depth: 6 }),
      format("%o", config),
      `${config.emailCodeSecret} ${config.counterHashSecret}`,
    ].join("\n");
    expect(printed).not.toContain(EMAIL_SECRET);
    expect(printed).not.toContain(COUNTER_SECRET);
    expect(printed).toContain("[redacted]");
  });

  it("reveals each secret only through reveal", () => {
    const config = parseConfig(VALID);
    expect(config.emailCodeSecret.reveal()).toBe(EMAIL_SECRET);
    expect(config.counterHashSecret.reveal()).toBe(COUNTER_SECRET);
  });
});
