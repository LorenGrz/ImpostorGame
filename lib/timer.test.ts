import { describe, expect, it } from "vitest";
import { addTime, left, pause, resume, startTimer } from "./timer";

describe("timer", () => {
  it("should count down from the start and never go below zero", () => {
    const t = startTimer(60_000, 1_000);
    expect(left(t, 31_000)).toBe(30_000);
    expect(left(t, 99_000)).toBe(0);
  });

  it("should freeze while paused and continue after resuming", () => {
    const p = pause(startTimer(60_000, 0), 10_000);
    expect(left(p, 50_000)).toBe(50_000);
    expect(left(resume(p, 50_000), 60_000)).toBe(40_000);
  });

  it("should add time both while running and while paused", () => {
    expect(left(addTime(startTimer(60_000, 0), 30_000, 0), 0)).toBe(90_000);
    expect(
      left(addTime(pause(startTimer(1_000, 0), 5_000), 30_000, 5_000), 9e9),
    ).toBe(30_000);
  });
});

describe("timer after the end", () => {
  it("should count added time from now when the timer already ran out", () => {
    expect(left(addTime(startTimer(1_000, 0), 30_000, 10_000), 10_000)).toBe(
      30_000,
    );
  });
});
