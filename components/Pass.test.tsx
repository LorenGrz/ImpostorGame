// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import type { Round } from "@/lib/round";
import { Pass } from "./Pass";

afterEach(cleanup);

const round: Round = {
  players: ["Ana", "Beto", "Caro", "Dani", "Eli", "Fede"],
  entry: { word: "Pizza", hint: "Horno", similar: "Empanada" },
  theme: "Comida",
  hint: "related",
  cards: Array.from({ length: 6 }, () => ({
    kind: "word" as const,
    word: "Pizza",
  })),
  impostors: [0],
  starter: 0,
  secretCount: false,
};

const pass = (index: number, seen = false) => (
  <Pass
    round={round}
    index={index}
    seen={seen}
    onOpen={() => {}}
    onNext={() => {}}
    onExit={() => {}}
  />
);
const renderAt = (index: number) => render(pass(index));

describe("Pass", () => {
  it("should fly the used card away face down when the phone moves on", () => {
    const { container } = renderAt(1);
    const used = container.querySelector("[data-used-card]");
    expect(used?.getAttribute("aria-hidden")).toBe("true");
    expect(used?.textContent).not.toContain("Pizza");
  });

  it("should have no used card when the first player holds the phone", () => {
    const { container } = renderAt(0);
    expect(container.querySelector("[data-used-card]")).toBeNull();
  });

  it("should stack one card per player still to come when the phone is at any player", () => {
    expect(renderAt(0).container.querySelectorAll("[data-deck]")).toHaveLength(
      5,
    );
    cleanup();
    expect(renderAt(4).container.querySelectorAll("[data-deck]")).toHaveLength(
      1,
    );
    cleanup();
    expect(renderAt(5).container.querySelectorAll("[data-deck]")).toHaveLength(
      0,
    );
  });

  it("should name who starts on the last button when everyone has seen their word", () => {
    render(
      <Pass
        round={{ ...round, starter: 3 }}
        index={5}
        seen
        onOpen={() => {}}
        onNext={() => {}}
        onExit={() => {}}
      />,
    );
    expect(
      screen.getByRole("button", { name: "Listo, empieza Dani" }),
    ).toBeTruthy();
  });

  it("should name the player when they hold the phone", () => {
    renderAt(2);
    expect(screen.getByText("Caro")).toBeTruthy();
  });

  it("should point the header to the next player when the holder has opened the card", () => {
    const { rerender } = renderAt(2);
    rerender(pass(2, true));
    expect(screen.getByText("Pasale el celu a")).toBeTruthy();
    expect(screen.getByText("Dani")).toBeTruthy();
    expect(screen.queryByText("Caro")).toBeNull();
  });

  it("should say who starts in the header when the last player has opened the card", () => {
    render(pass(5, true));
    expect(screen.getByText("Empieza")).toBeTruthy();
    expect(screen.getByText("Ana")).toBeTruthy();
    expect(screen.queryByText("Pasale el celu a")).toBeNull();
  });

  it("should close the next card when the phone moves on while one is held", () => {
    const { rerender } = renderAt(0);
    fireEvent.keyDown(
      screen.getByLabelText("Mantené apretado para ver tu palabra"),
      { key: " " },
    );
    expect(screen.queryByText("Pizza")).not.toBeNull();
    rerender(pass(1));
    expect(screen.queryByText("Pizza")).toBeNull();
    expect(
      screen.getByLabelText("Mantené apretado para ver tu palabra"),
    ).toBeTruthy();
  });
});
