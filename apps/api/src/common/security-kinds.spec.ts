import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { COUNTER_KINDS, KIND_FORMAT, SECURITY_EVENT_KINDS } from "./security-kinds.js";

const MIGRATION = new URL("../migrations/1796256000000-identity-sessions-and-logs.ts", import.meta.url);

describe("the lists of kinds", () => {
  it("lists each security event kind once, in the database's format", () => {
    expect(new Set(SECURITY_EVENT_KINDS).size).toBe(SECURITY_EVENT_KINDS.length);
    for (const kind of SECURITY_EVENT_KINDS) expect(KIND_FORMAT.test(kind), kind).toBe(true);
  });

  it("lists each counter kind once, in the database's format", () => {
    expect(new Set(COUNTER_KINDS).size).toBe(COUNTER_KINDS.length);
    for (const kind of COUNTER_KINDS) expect(KIND_FORMAT.test(kind), kind).toBe(true);
  });

  it.each(["Sign In", "x", "1abc", "a-b", "a".repeat(65), ""])("rejects %j as a kind", (value) => {
    expect(KIND_FORMAT.test(value)).toBe(false);
  });

  it("matches the format rule written in the migration, for both tables", () => {
    const rules = [...readFileSync(MIGRATION, "utf8").matchAll(/kind ~ '([^']+)'/g)].map((match) => match[1]);
    expect(rules).toEqual([KIND_FORMAT.source, KIND_FORMAT.source]);
  });
});
