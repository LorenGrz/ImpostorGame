// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createRound, type HintMode } from "@/lib/round";
import { Reveal } from "./Reveal";

afterEach(cleanup);

const entry = { word: "Pizza", hint: "Horno", similar: "Empanada" };
const round = (hint: HintMode, impostors = 1) =>
  createRound(
    { players: ["Ana", "Beto", "Caro", "Dani", "Eli"], impostors, hint },
    entry,
    { id: "comida", name: "Comida", entries: [entry] },
    () => 0,
  );

describe("Reveal", () => {
  it("should name every impostor and the secret word", () => {
    render(
      <Reveal
        round={round("none", 2)}
        winner={null}
        onAgain={() => {}}
        onSettings={() => {}}
      />,
    );
    expect(screen.getByText("Los impostores eran")).toBeTruthy();
    expect(screen.getByText("Ana")).toBeTruthy();
    expect(screen.getByText("Beto")).toBeTruthy();
    expect(screen.getByText("Pizza")).toBeTruthy();
  });

  it("should show what the impostor saw for each hint mode", () => {
    const seen: [HintMode, string, string][] = [
      ["related", "Su pista", "Horno"],
      ["category", "Su temática", "Comida"],
      ["similar", "Su palabra", "Empanada"],
    ];
    for (const [hint, label, value] of seen) {
      render(
        <Reveal
          round={round(hint)}
          winner={null}
          onAgain={() => {}}
          onSettings={() => {}}
        />,
      );
      expect(screen.getByText("El impostor era")).toBeTruthy();
      expect(screen.getByText(label)).toBeTruthy();
      expect(screen.getByText(value)).toBeTruthy();
      cleanup();
    }
  });

  it("should start another round or go back to the settings", () => {
    const onAgain = vi.fn();
    const onSettings = vi.fn();
    render(
      <Reveal
        round={round("none")}
        winner={null}
        onAgain={onAgain}
        onSettings={onSettings}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Otra ronda" }));
    fireEvent.click(
      screen.getByRole("button", { name: "Cambiar jugadores o reglas" }),
    );
    expect(onAgain).toHaveBeenCalledOnce();
    expect(onSettings).toHaveBeenCalledOnce();
  });

  it("should name the winning side when the vote decided the game", () => {
    render(
      <Reveal
        round={round("none")}
        winner="civilians"
        onAgain={() => {}}
        onSettings={() => {}}
      />,
    );
    expect(screen.getByText("Ganaron los civiles")).toBeTruthy();
  });

  it("should name no winner when the group stopped the game", () => {
    render(
      <Reveal
        round={round("none")}
        winner={null}
        onAgain={() => {}}
        onSettings={() => {}}
      />,
    );
    expect(screen.queryByText(/Ganaron/)).toBeNull();
  });
});
