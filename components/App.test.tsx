// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { App } from "./App";
import { holdFor } from "./holdFor.test-util";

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
  it("should slide forward into each view and back when leaving the game", () => {
    const navs: (string | undefined)[] = [];
    document.startViewTransition = (update?: ViewTransitionUpdateCallback) => {
      navs.push(document.documentElement.dataset.nav);
      void update?.();
      return {} as ViewTransition;
    };
    try {
      render(<App />);
      fireEvent.click(screen.getByRole("button", { name: "Jugar" }));
      fireEvent.click(screen.getByRole("button", { name: "Jugar" }));
      hold(screen.getByLabelText("Mantené apretado para ver tu palabra"));
      fireEvent.click(screen.getByRole("button", { name: /^Listo/ }));
      // The next player stays in the same view: the deck animates, not the page.
      expect(navs).toEqual(["forward", "forward"]);
      fireEvent.click(screen.getByRole("button", { name: "Salir" }));
      expect(screen.getByRole("heading", { name: "Ajustes" })).toBeTruthy();
      fireEvent.click(screen.getByRole("button", { name: "Inicio" }));
      expect(navs).toEqual(["forward", "forward", "back", "back"]);
    } finally {
      // @ts-expect-error jsdom has no view transitions; restore that.
      delete document.startViewTransition;
    }
  });

  it("should play the home intro only when the app opens", () => {
    render(<App />);
    const title = () => screen.getByRole("heading", { name: "Impostor" });
    expect(title().classList.contains("land")).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Jugar" }));
    fireEvent.click(screen.getByRole("button", { name: "Inicio" }));
    expect(title().classList.contains("land")).toBe(false);
  });

  it("should open on the home screen and reach the rules and the settings", () => {
    render(<App />);
    expect(screen.getByText("by LorenGrz")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Reglas" }));
    expect(screen.getByRole("heading", { name: "Reglas" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Entendido" }));
    fireEvent.click(screen.getByRole("button", { name: "Jugar" }));
    expect(screen.getByRole("heading", { name: "Ajustes" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Inicio" }));
    expect(screen.getByText("by LorenGrz")).toBeTruthy();
  });

  it("should start a fresh game with every theme on, Picante included", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "Jugar" }));
    fireEvent.click(screen.getByRole("button", { name: /^Todas \(\d+\)$/ }));
    const pressed = (name: string) =>
      screen.getByRole("button", { name }).getAttribute("aria-pressed");
    expect(pressed("Todas")).toBe("true");
    expect(pressed("Picante +18")).toBe("true");
  });

  // Math.random() = 0 makes "Jugador 1" the only impostor and the first to talk.
  const dealAll = () => {
    vi.spyOn(Math, "random").mockReturnValue(0);
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "Jugar" }));
    fireEvent.click(screen.getByRole("button", { name: "Jugar" }));
    for (const n of [1, 2, 3, 4]) {
      expect(screen.getByText(`Jugador ${n}`)).toBeTruthy();
      const next = screen.getByRole("button", {
        name: /Mirá tu palabra|Listo/,
      });
      expect(next).toHaveProperty("disabled", true);
      hold(screen.getByLabelText("Mantené apretado para ver tu palabra"));
      fireEvent.click(screen.getByRole("button", { name: /^Listo/ }));
    }
    expect(screen.getByText("Empieza")).toBeTruthy();
  };
  const voteOut = (player: string) => {
    fireEvent.click(screen.getByRole("button", { name: "Votar" }));
    fireEvent.click(screen.getByRole("radio", { name: player }));
    holdFor(`Mantené para eliminar a ${player}`);
  };

  it("should keep playing after a civilian is out and end when the impostor is caught", () => {
    dealAll();
    voteOut("Jugador 2");
    expect(screen.getByText("Jugador 2 era civil")).toBeTruthy();
    // The next starter is drawn again among those still in: 0.99 picks the last one.
    vi.spyOn(Math, "random").mockReturnValue(0.99);
    fireEvent.click(screen.getByRole("button", { name: "Seguir debatiendo" }));
    expect(screen.getByText("Jugador 4")).toBeTruthy();
    expect(screen.getByText("Afuera: Jugador 2 (civil)")).toBeTruthy();
    // Catching the last impostor ends the game: straight to the end, no stop on the way.
    voteOut("Jugador 1");
    expect(screen.getByText("Ganaron los civiles")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Otra ronda" })).toBeTruthy();
  });

  it("should stop on the verdict when one of two impostors is caught", () => {
    const players = [1, 2, 3, 4, 5].map((id) => ({
      id,
      name: `Jugador ${id}`,
    }));
    localStorage.setItem(
      "impostor:v1",
      JSON.stringify({
        settings: { players, impostors: 2, themes: ["comida"] },
        used: [],
        version: 2,
      }),
    );
    // Math.random() = 0 makes Jugador 1 and Jugador 2 the impostors.
    vi.spyOn(Math, "random").mockReturnValue(0);
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "Jugar" }));
    fireEvent.click(screen.getByRole("button", { name: "Jugar" }));
    for (let n = 0; n < 5; n++) {
      hold(screen.getByLabelText("Mantené apretado para ver tu palabra"));
      fireEvent.click(screen.getByRole("button", { name: /^Listo/ }));
    }
    voteOut("Jugador 1");
    expect(screen.getByText("¡Jugador 1 era impostor!")).toBeTruthy();
    expect(screen.getByText("Queda 1")).toBeTruthy();
    expect(
      screen.getByRole("button", { name: "Seguir debatiendo" }),
    ).toBeTruthy();
  });

  it("should let the impostor win when they match the civilians left", () => {
    dealAll();
    voteOut("Jugador 2");
    fireEvent.click(screen.getByRole("button", { name: "Seguir debatiendo" }));
    voteOut("Jugador 3");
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
