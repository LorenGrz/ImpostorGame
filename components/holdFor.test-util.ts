import { act, fireEvent, screen } from "@testing-library/react";
import { vi } from "vitest";
import { HOLD_MS } from "./HoldButton";

/** Holds the HoldButton with this name long enough to fire (keyboard path, fake timers). */
export function holdFor(name: string) {
  vi.useFakeTimers();
  fireEvent.keyDown(screen.getByRole("button", { name }), { key: " " });
  act(() => {
    vi.advanceTimersByTime(HOLD_MS);
  });
  vi.useRealTimers();
}
