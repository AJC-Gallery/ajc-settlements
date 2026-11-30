import { describe, expect, it } from "vitest";
import { FakeTokenSource } from "../../test/support/fake-token-source.js";
import { RANDOM_BYTES_MAX, RANDOM_INT_BOUND_MAX, systemTokenSource } from "./token-source.js";

describe("systemTokenSource.bytes", () => {
  it("returns the requested number of bytes when the length is valid", () => {
    expect(systemTokenSource.bytes(32)).toHaveLength(32);
    expect(systemTokenSource.bytes(1)).toHaveLength(1);
    expect(systemTokenSource.bytes(RANDOM_BYTES_MAX)).toHaveLength(RANDOM_BYTES_MAX);
  });

  it("returns different bytes on each call", () => {
    expect(systemTokenSource.bytes(32).equals(systemTokenSource.bytes(32))).toBe(false);
  });

  it.each([0, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY, RANDOM_BYTES_MAX + 1])(
    "rejects a length of %s",
    (length) => {
      expect(() => systemTokenSource.bytes(length)).toThrow(RangeError);
    },
  );
});

describe("systemTokenSource.int", () => {
  it("returns 0 when the bound is 1", () => {
    expect(systemTokenSource.int(1)).toBe(0);
  });

  it("stays below the bound and reaches every value when drawn many times", () => {
    const seen = new Set<number>();
    for (let draw = 0; draw < 2_000; draw += 1) {
      const value = systemTokenSource.int(10);
      expect(Number.isInteger(value) && value >= 0 && value < 10).toBe(true);
      seen.add(value);
    }
    expect(seen.size).toBe(10);
  });

  it("accepts the largest bound", () => {
    const value = systemTokenSource.int(RANDOM_INT_BOUND_MAX);
    expect(value).toBeGreaterThanOrEqual(0);
    expect(value).toBeLessThan(RANDOM_INT_BOUND_MAX);
  });

  it.each([0, -1, 2.5, Number.NaN, Number.POSITIVE_INFINITY, RANDOM_INT_BOUND_MAX + 1])(
    "rejects a bound of %s",
    (bound) => {
      expect(() => systemTokenSource.int(bound)).toThrow(RangeError);
    },
  );
});

describe("FakeTokenSource", () => {
  it("returns the queued bytes in order when the lengths match", () => {
    const source = new FakeTokenSource({ bytes: [Buffer.from([1, 2]), Buffer.from([3])] });
    expect([...source.bytes(2)]).toEqual([1, 2]);
    expect([...source.bytes(1)]).toEqual([3]);
  });

  it("returns a copy, so changing the result does not change the queue", () => {
    const queued = Buffer.from([9, 9]);
    const source = new FakeTokenSource({ bytes: [queued] });
    source.bytes(2).fill(0);
    expect([...queued]).toEqual([9, 9]);
  });

  it("fails when the queue is empty or the length differs", () => {
    const source = new FakeTokenSource({ bytes: [Buffer.from([1, 2])] });
    expect(() => source.bytes(3)).toThrow("length 2, but 3 were asked for");
    expect(() => source.bytes(2)).toThrow("no more queued bytes");
  });

  it("returns the queued numbers in order when they fit the bound", () => {
    const source = new FakeTokenSource({ ints: [7, 0] });
    expect(source.int(10)).toBe(7);
    expect(source.int(10)).toBe(0);
  });

  it("fails when the queue is empty or the number is outside the bound", () => {
    const source = new FakeTokenSource({ ints: [10] });
    expect(() => source.int(10)).toThrow("outside 0 to 9");
    expect(() => source.int(10)).toThrow("no more queued numbers");
  });
});
