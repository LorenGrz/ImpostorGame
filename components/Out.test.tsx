// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { HOLD_MS } from "./HoldButton";
import { Out } from "./Out";

beforeAll(() => {
  Element.prototype.setPointerCapture = () => {};
});
afterEach(cleanup);

type Props = Parameters<typeof Out>[0];
const renderOut = (props: Partial<Props>) => {
  const all: Props = {
    name: "Beto",
    wasImpostor: false,
    impostorsLeft: 1,
    over: false,
    onContinue: vi.fn(),
    onEnd: vi.fn(),
    ...props,
  };
  render(<Out {...all} />);
  return all;
};

const reveal = () => {
  vi.useFakeTimers();
  fireEvent.keyDown(
    screen.getByRole("button", { name: "Mantené para ver qué era" }),
    { key: " " },
  );
  act(() => {
    vi.advanceTimersByTime(HOLD_MS);
  });
  vi.useRealTimers();
};

describe("Out", () => {
  it("should hide the role until the group holds to see it", () => {
    renderOut({});
    expect(screen.queryByText(/era civil/)).toBeNull();
    reveal();
    expect(screen.getByText("Beto era civil")).toBeTruthy();
  });

  it("should keep debating when a civilian was voted out", () => {
    const { onContinue } = renderOut({});
    reveal();
    fireEvent.click(screen.getByRole("button", { name: "Seguir debatiendo" }));
    expect(onContinue).toHaveBeenCalledOnce();
  });

  it("should say how many impostors are left when one is caught", () => {
    renderOut({ wasImpostor: true, impostorsLeft: 1 });
    reveal();
    expect(screen.getByText("¡Beto era impostor!")).toBeTruthy();
    expect(screen.getByText("Queda 1")).toBeTruthy();
  });

  it("should keep the count secret when the group chose not to know", () => {
    renderOut({ wasImpostor: true, impostorsLeft: null });
    reveal();
    expect(screen.getByText("¿Habrá otro?")).toBeTruthy();
  });

  it("should go to the end when the vote decided the game", () => {
    const { onEnd } = renderOut({
      wasImpostor: true,
      impostorsLeft: 0,
      over: true,
    });
    reveal();
    fireEvent.click(screen.getByRole("button", { name: "Ver el final" }));
    expect(onEnd).toHaveBeenCalledOnce();
  });

  it("should not promise more play when a civilian out ends the game", () => {
    renderOut({ over: true });
    reveal();
    expect(screen.getByText("Eliminaron a un civil.")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Ver el final" })).toBeTruthy();
  });
});
