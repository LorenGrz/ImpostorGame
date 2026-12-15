// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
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
};

const renderAt = (index: number) =>
  render(
    <Pass
      round={round}
      index={index}
      seen={false}
      onOpen={() => {}}
      onNext={() => {}}
      onExit={() => {}}
    />,
  );

describe("Pass", () => {
  it("should fly the used card away face down when the phone moves on", () => {
    const { container } = renderAt(1);
    const used = container.querySelector("[data-used-card]");
    expect(used?.getAttribute("aria-hidden")).toBe("true");
    expect(used?.textContent).not.toContain("Pizza");
  });

  it("should have no used card for the first player", () => {
    const { container } = renderAt(0);
    expect(container.querySelector("[data-used-card]")).toBeNull();
  });

  it("should show up to three cards left in the deck", () => {
    expect(renderAt(0).container.querySelectorAll("[data-deck]")).toHaveLength(
      3,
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

  it("should name the player who holds the phone", () => {
    renderAt(2);
    expect(screen.getByText("Caro")).toBeTruthy();
  });
});
