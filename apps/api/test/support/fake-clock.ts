import type { Clock } from "../../src/platform/clock.js";

/** For tests only. A clock that stands still until a test moves it. */
export class FakeClock implements Clock {
  private currentMs: number;

  constructor(start: Date) {
    this.currentMs = start.getTime();
  }

  now(): Date {
    return new Date(this.currentMs);
  }

  advanceMs(milliseconds: number): void {
    this.currentMs += milliseconds;
  }
}
