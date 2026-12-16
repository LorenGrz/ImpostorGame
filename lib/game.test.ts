import { describe, expect, it } from "vitest";
import { alive, eliminate, pickStarter, startGame, winner } from "./game";
import type { Round } from "./round";

const round = (
  players: number,
  impostors: number[],
  secretCount = false,
): Round => ({
  players: Array.from({ length: players }, (_, i) => `P${i}`),
  entry: { word: "Pizza", hint: "Horno", similar: "Empanada" },
  theme: "Comida",
  hint: "related",
  cards: [],
  impostors,
  starter: 0,
  secretCount,
});

describe("winner", () => {
  it("should be nobody yet when the game starts", () => {
    expect(winner(startGame(round(4, [1])))).toBeNull();
  });

  it("should be the civilians when every impostor is out", () => {
    const g = eliminate(startGame(round(5, [1, 3])), 1).game;
    expect(winner(g)).toBeNull();
    expect(winner(eliminate(g, 3).game)).toBe("civilians");
  });

  it("should be the impostors when they match the civilians left", () => {
    // 4 players, 1 impostor: one civilian out leaves 1 vs 2, a second leaves 1 vs 1.
    const g = eliminate(startGame(round(4, [0])), 1).game;
    expect(winner(g)).toBeNull();
    expect(winner(eliminate(g, 2).game)).toBe("impostors");
  });
});

describe("eliminate", () => {
  it("should say a civilian was out when the seat holds a word", () => {
    const r = eliminate(startGame(round(4, [2])), 0);
    expect(r.wasImpostor).toBe(false);
    expect(alive(r.game)).toEqual([1, 2, 3]);
  });

  it("should count the impostors left when one is caught", () => {
    const r = eliminate(startGame(round(6, [1, 4])), 4);
    expect(r.wasImpostor).toBe(true);
    expect(r.impostorsLeft).toBe(1);
  });

  it("should hide how many impostors are left when the count was secret", () => {
    const r = eliminate(startGame(round(6, [1, 4], true)), 4);
    expect(r.impostorsLeft).toBeNull();
  });

  it("should refuse a seat when it is already out", () => {
    const g = eliminate(startGame(round(4, [2])), 0).game;
    expect(() => eliminate(g, 0)).toThrow();
  });
});

describe("pickStarter", () => {
  it("should only pick players who are still in when some are out", () => {
    const g = eliminate(eliminate(startGame(round(5, [4])), 0).game, 1).game;
    expect(pickStarter(g, () => 0)).toBe(2);
    expect(pickStarter(g, () => 0.99)).toBe(4);
  });
});
