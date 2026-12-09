import { format, inspect } from "node:util";
import { describe, expect, it } from "vitest";
import { Secret } from "./secret.js";

const VALUE = "hunter2-very-secret-value";

describe("Secret", () => {
  it("returns its value through reveal when asked", () => {
    expect(new Secret(VALUE).reveal()).toBe(VALUE);
  });

  it("prints as [redacted] in every printed form", () => {
    const holder = { name: "config", secret: new Secret(VALUE) };
    const forms = [
      JSON.stringify(holder),
      JSON.stringify([holder.secret]),
      String(holder.secret),
      `${holder.secret}`,
      inspect(holder, { depth: 5 }),
      format("%o %O %s %j", holder, holder, holder.secret, holder),
      Object.keys(holder.secret).join(","),
    ];
    for (const form of forms) expect(form).not.toContain(VALUE);
    expect(String(holder.secret)).toBe("[redacted]");
    expect(JSON.stringify(holder)).toContain("[redacted]");
  });

  it("copies nothing when it is spread or assigned", () => {
    expect({ ...new Secret(VALUE) }).toEqual({});
    expect(Object.assign({}, new Secret(VALUE))).toEqual({});
  });
});
