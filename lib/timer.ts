/** A countdown kept as data: running ones store when they end, paused ones how much was left. */
export type Timer =
  { running: true; endsAt: number } | { running: false; left: number };

export const startTimer = (ms: number, now: number): Timer => ({
  running: true,
  endsAt: now + ms,
});

export const left = (t: Timer, now: number): number =>
  t.running ? Math.max(0, t.endsAt - now) : t.left;

export const pause = (t: Timer, now: number): Timer => ({
  running: false,
  left: left(t, now),
});

export const resume = (t: Timer, now: number): Timer =>
  t.running ? t : startTimer(t.left, now);

/** Adding to a finished running timer counts from now, not from when it ended. */
export const addTime = (t: Timer, ms: number, now: number): Timer =>
  t.running
    ? { running: true, endsAt: Math.max(t.endsAt, now) + ms }
    : { running: false, left: t.left + ms };
