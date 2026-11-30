import type { TokenSource } from "../../src/platform/token-source.js";

export interface QueuedValues {
  readonly bytes?: readonly Buffer[];
  readonly ints?: readonly number[];
}

/** For tests only. Hands out the bytes and numbers a test queued, in order, and fails loudly when they run out or do not fit. */
export class FakeTokenSource implements TokenSource {
  private readonly byteQueue: Buffer[];
  private readonly intQueue: number[];

  constructor(queued: QueuedValues = {}) {
    this.byteQueue = [...(queued.bytes ?? [])];
    this.intQueue = [...(queued.ints ?? [])];
  }

  bytes(length: number): Buffer {
    const next = this.byteQueue.shift();
    if (next === undefined) throw new Error("FakeTokenSource has no more queued bytes");
    if (next.length !== length) throw new Error(`queued bytes have length ${next.length}, but ${length} were asked for`);
    return Buffer.from(next);
  }

  int(maxExclusive: number): number {
    const next = this.intQueue.shift();
    if (next === undefined) throw new Error("FakeTokenSource has no more queued numbers");
    if (!Number.isInteger(next) || next < 0 || next >= maxExclusive) {
      throw new Error(`queued number ${next} is outside 0 to ${maxExclusive - 1}`);
    }
    return next;
  }
}
