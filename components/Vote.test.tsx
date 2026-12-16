// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { eliminate, startGame } from "@/lib/game";
import { createRound } from "@/lib/round";
import { holdFor } from "./holdFor.test-util";
import { Vote } from "./Vote";

beforeAll(() => {
  Element.prototype.setPointerCapture = () => {};
});
afterEach(cleanup);

const entry = { word: "Pizza", hint: "Horno", similar: "Empanada" };
const game = eliminate(
  startGame(
    createRound(
      { players: ["Ana", "Beto", "Caro", "Dani"], impostors: 1, hint: "none" },
      entry,
      { id: "comida", name: "Comida", entries: [entry] },
      () => 0,
    ),
  ),
  1,
).game;

const renderVote = () => {
  const props = {
    onEliminate: vi.fn<(seat: number) => void>(),
    onTie: vi.fn(),
    onEnd: vi.fn(),
  };
  render(<Vote game={game} onExit={() => {}} {...props} />);
  return props;
};

describe("Vote", () => {
  it("should list only the players still in when it opens", () => {
    renderVote();
    const names = screen.getAllByRole("radio").map((r) => r.textContent);
    expect(names).toEqual(["Ana", "Caro", "Dani"]);
  });

  it("should eliminate the chosen player when the group holds to confirm", () => {
    const { onEliminate } = renderVote();
    fireEvent.click(screen.getByRole("radio", { name: "Caro" }));
    expect(onEliminate).not.toHaveBeenCalled();
    holdFor("Mantené para eliminar a Caro");
    expect(onEliminate).toHaveBeenCalledWith(2);
  });

  it("should not offer to eliminate when nobody is chosen", () => {
    renderVote();
    expect(
      screen.getByRole("button", { name: "Elegí a quién votaron" }),
    ).toHaveProperty("disabled", true);
  });

  it("should go back to debate when the vote is a tie", () => {
    const { onTie, onEliminate } = renderVote();
    fireEvent.click(screen.getByRole("button", { name: "Empate, nadie sale" }));
    expect(onTie).toHaveBeenCalledOnce();
    expect(onEliminate).not.toHaveBeenCalled();
  });

  it("should reveal everything when the group stops the game", () => {
    const { onEnd } = renderVote();
    fireEvent.click(screen.getByRole("button", { name: "Terminar y revelar" }));
    expect(onEnd).toHaveBeenCalledOnce();
  });
});
