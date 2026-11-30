import { describe, expect, it } from "vitest";
import { FakeClock } from "../../test/support/fake-clock.js";
import { systemClock } from "./clock.js";

describe("systemClock", () => {
  it("returns the current time when called", () => {
    const before = Date.now();
    const value = systemClock.now().getTime();
    const after = Date.now();
    expect(value).toBeGreaterThanOrEqual(before);
    expect(value).toBeLessThanOrEqual(after);
  });

  it("returns a new Date each time, so changing one does not change the clock", () => {
    const first = systemClock.now();
    first.setFullYear(1999);
    expect(systemClock.now().getFullYear()).not.toBe(1999);
  });
});

describe("FakeClock", () => {
  const START = "2026-11-30T12:00:00.000Z";

  it("stands still when nobody moves it", () => {
    const clock = new FakeClock(new Date(START));
    expect(clock.now().toISOString()).toBe(START);
    expect(clock.now().toISOString()).toBe(START);
  });

  it("moves forward by the milliseconds given when advanced", () => {
    const clock = new FakeClock(new Date(START));
    clock.advanceMs(90_000);
    expect(clock.now().toISOString()).toBe("2026-11-30T12:01:30.000Z");
  });

  it("returns a copy, so a caller cannot change it", () => {
    const clock = new FakeClock(new Date(START));
    clock.now().setFullYear(1999);
    expect(clock.now().toISOString()).toBe(START);
  });

  it("is not changed by later changes to the start date it was given", () => {
    const start = new Date(START);
    const clock = new FakeClock(start);
    start.setFullYear(1999);
    expect(clock.now().toISOString()).toBe(START);
  });
});
