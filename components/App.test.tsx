// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { App } from "./App";
import { HOLD_MS } from "./HoldButton";

vi.mock("@/lib/sound", () => ({ play: vi.fn(), buzz: vi.fn() }));

beforeAll(() => {
  window.matchMedia = () => ({ matches: false }) as MediaQueryList;
  window.scrollTo = () => {};
  Element.prototype.setPointerCapture = () => {};
});
afterEach(() => {
  cleanup();
  localStorage.clear();
});

const hold = (el: HTMLElement) => {
  fireEvent.keyDown(el, { key: " " });
  fireEvent.keyUp(el, { key: " " });
};

describe("App", () => {
  it("should start a fresh game with every theme but the adult one", () => {
    render(<App />);
    const pressed = (name: string) =>
      screen.getByRole("button", { name }).getAttribute("aria-pressed");
    expect(pressed("Todas")).toBe("true");
    expect(pressed("Picante +18")).toBe("false");
  });

  it("should deal one card per player in list order, then debate and reveal", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "Jugar" }));
    for (const n of [1, 2, 3, 4]) {
      expect(screen.getByText(`Jugador ${n}`)).toBeTruthy();
      const next = screen.getByRole("button", {
        name: /Mirá tu palabra|Listo/,
      });
      expect(next).toHaveProperty("disabled", true);
      hold(screen.getByLabelText("Mantené apretado para ver tu palabra"));
      fireEvent.click(screen.getByRole("button", { name: /Listo/ }));
    }
    expect(screen.getByText("Empieza")).toBeTruthy();

    vi.useFakeTimers();
    fireEvent.keyDown(
      screen.getByRole("button", { name: "Mantené para revelar" }),
      { key: " " },
    );
    act(() => {
      vi.advanceTimersByTime(HOLD_MS);
    });
    vi.useRealTimers();
    expect(screen.getByText(/El impostor era/)).toBeTruthy();
    expect(screen.getByRole("button", { name: "Otra ronda" })).toBeTruthy();
  });

  it("should save the played word so the next round draws another", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "Jugar" }));
    const used = (
      JSON.parse(localStorage.getItem("impostor:v1") ?? "{}") as {
        used: string[];
      }
    ).used;
    expect(used).toHaveLength(1);
    fireEvent.click(screen.getByText("Salir"));
    fireEvent.click(screen.getByRole("button", { name: "Jugar" }));
    const again = (
      JSON.parse(localStorage.getItem("impostor:v1") ?? "{}") as {
        used: string[];
      }
    ).used;
    expect(again).toHaveLength(2);
    expect(again[1]).not.toBe(again[0]);
  });
});
