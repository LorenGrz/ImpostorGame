// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HOLD_MS, HoldButton } from "./HoldButton";

beforeEach(() => {
  vi.useFakeTimers();
  Element.prototype.setPointerCapture = () => {};
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("HoldButton", () => {
  it("should fire only after being held for the whole hold time", () => {
    const onDone = vi.fn();
    render(<HoldButton label="Revelar" onDone={onDone} />);
    const b = screen.getByRole("button");
    fireEvent.pointerDown(b, { pointerId: 1 });
    act(() => {
      vi.advanceTimersByTime(HOLD_MS - 1);
    });
    expect(onDone).not.toHaveBeenCalled();
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(onDone).toHaveBeenCalledOnce();
  });

  it("should not fire when released early, even with reduced motion", () => {
    const onDone = vi.fn();
    render(<HoldButton label="Revelar" onDone={onDone} />);
    const b = screen.getByRole("button");
    fireEvent.pointerDown(b, { pointerId: 1 });
    act(() => {
      vi.advanceTimersByTime(100);
    });
    fireEvent.pointerUp(b, { pointerId: 1 });
    act(() => {
      vi.advanceTimersByTime(HOLD_MS * 2);
    });
    expect(onDone).not.toHaveBeenCalled();
  });
});
