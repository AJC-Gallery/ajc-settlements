/**
 * The only source of "now" for application code (structure rule 4). A service receives a Clock, so a
 * test can hand it a fixed one and get exact answers.
 */
export interface Clock {
  /** A new Date on every call, so a caller can never move the clock by changing the result. */
  now(): Date;
}

/** The real clock. Only config and platform may read the system time. */
export const systemClock: Clock = {
  now: () => new Date(),
};
