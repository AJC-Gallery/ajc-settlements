import { describe, expect, it } from "vitest";
import { parseConfig } from "../config/config.js";
import { createLogger } from "./logger.js";

const EMAIL_SECRET = "test-email-code-secret-0123456789abcdef";
const COUNTER_SECRET = "test-counter-hash-secret-0123456789abc";
const DATABASE_PASSWORD = "secret-pw";

const config = parseConfig({
  NODE_ENV: "production",
  PORT: "3100",
  ALLOWED_ORIGINS: "https://app.example.com",
  TRUST_PROXY_HOPS: "1",
  DATABASE_URL: `postgres://ajc_app:${DATABASE_PASSWORD}@db.example.com:5432/ajc`,
  DB_POOL_MAX: "5",
  EMAIL_CODE_SECRET: EMAIL_SECRET,
  COUNTER_HASH_SECRET: COUNTER_SECRET,
});

function logged(fields: Record<string, unknown>): string {
  const lines: string[] = [];
  const sink = { write: (line: string): void => void lines.push(line) };
  createLogger({ level: "debug", sink, now: () => new Date("2026-12-08T00:00:00.000Z") }).info("probe", fields);
  return lines.join("");
}

describe("logging the configuration", () => {
  it("prints no secret and no connection string when the whole config is logged", () => {
    const line = logged({ config });
    for (const value of [EMAIL_SECRET, COUNTER_SECRET, DATABASE_PASSWORD]) expect(line).not.toContain(value);
    expect(line).toContain('"emailCodeSecret":"[REDACTED]"');
    expect(line).toContain('"counterHashSecret":"[REDACTED]"');
    expect(line).toContain('"databaseUrl":"[REDACTED]"');
  });

  it("prints no secret when a Secret is logged under an innocent key", () => {
    const line = logged({ value: config.emailCodeSecret, other: config.counterHashSecret });
    expect(line).not.toContain(EMAIL_SECRET);
    expect(line).not.toContain(COUNTER_SECRET);
  });
});
