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
  vi.restoreAllMocks();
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

  // Math.random() = 0 makes "Jugador 1" the only impostor and the first to talk.
  const dealAll = () => {
    vi.spyOn(Math, "random").mockReturnValue(0);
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
  };
  const holdFor = (name: string) => {
    vi.useFakeTimers();
    fireEvent.keyDown(screen.getByRole("button", { name }), { key: " " });
    act(() => {
      vi.advanceTimersByTime(HOLD_MS);
    });
    vi.useRealTimers();
  };
  const voteOut = (player: string) => {
    fireEvent.click(screen.getByRole("button", { name: "Votar" }));
    fireEvent.click(screen.getByRole("radio", { name: player }));
    holdFor(`Mantené para eliminar a ${player}`);
    holdFor("Mantené para ver qué era");
  };

  it("should keep playing after a civilian is out and end when the impostor is caught", () => {
    dealAll();
    voteOut("Jugador 2");
    expect(screen.getByText("Jugador 2 era civil")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Seguir debatiendo" }));
    expect(screen.getByText("Afuera: Jugador 2 (civil)")).toBeTruthy();
    voteOut("Jugador 1");
    expect(screen.getByText("¡Jugador 1 era impostor!")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Ver el final" }));
    expect(screen.getByText("Ganaron los civiles")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Otra ronda" })).toBeTruthy();
  });

  it("should let the impostor win when they match the civilians left", () => {
    dealAll();
    voteOut("Jugador 2");
    fireEvent.click(screen.getByRole("button", { name: "Seguir debatiendo" }));
    voteOut("Jugador 3");
    fireEvent.click(screen.getByRole("button", { name: "Ver el final" }));
    expect(screen.getByText("Ganaron los impostores")).toBeTruthy();
  });

  it("should debate again without anyone out when the vote is a tie", () => {
    dealAll();
    fireEvent.click(screen.getByRole("button", { name: "Votar" }));
    fireEvent.click(screen.getByRole("button", { name: "Empate, nadie sale" }));
    expect(screen.getByText("Empieza")).toBeTruthy();
    expect(screen.queryByText(/Afuera/)).toBeNull();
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
