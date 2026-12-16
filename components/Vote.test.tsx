// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { eliminate, startGame } from "@/lib/game";
import { createRound } from "@/lib/round";
import { HOLD_MS } from "./HoldButton";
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

  it("should eliminate the chosen player only after a hold", () => {
    const { onEliminate } = renderVote();
    fireEvent.click(screen.getByRole("radio", { name: "Caro" }));
    vi.useFakeTimers();
    const hold = screen.getByRole("button", {
      name: "Mantené para eliminar a Caro",
    });
    fireEvent.keyDown(hold, { key: " " });
    expect(onEliminate).not.toHaveBeenCalled();
    act(() => {
      vi.advanceTimersByTime(HOLD_MS);
    });
    vi.useRealTimers();
    expect(onEliminate).toHaveBeenCalledWith(2);
  });

  it("should not offer to eliminate when nobody is chosen", () => {
    renderVote();
    expect(
      screen.getByRole("button", { name: "Elegí a quién votaron" }),
    ).toHaveProperty("disabled", true);
  });

  it("should go back to debate on a tie and reveal all when asked", () => {
    const { onTie, onEnd } = renderVote();
    fireEvent.click(screen.getByRole("button", { name: "Empate, nadie sale" }));
    fireEvent.click(screen.getByRole("button", { name: "Terminar y revelar" }));
    expect(onTie).toHaveBeenCalledOnce();
    expect(onEnd).toHaveBeenCalledOnce();
  });
});
