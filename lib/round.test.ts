import { describe, expect, it } from "vitest";
import { createRound, maxImpostors, type ImpostorCount } from "./round";
import type { Entry, Theme } from "./words/types";

const pizza: Entry = { word: "Pizza", hint: "Horno", similar: "Empanada" };
const food: Theme = { id: "comida", name: "Comida", entries: [pizza] };
const players = ["Ana", "Beto", "Caro", "Dani", "Eli"];

describe("maxImpostors", () => {
  it("should allow less than half of the players", () => {
    expect(maxImpostors(3)).toBe(1);
    expect(maxImpostors(4)).toBe(1);
    expect(maxImpostors(5)).toBe(2);
    expect(maxImpostors(7)).toBe(3);
    expect(maxImpostors(20)).toBe(9);
  });
});

describe("createRound", () => {
  const base = { players, impostors: 2 as const, hint: "none" as const };

  it("should give the word to everyone but the impostors", () => {
    const r = createRound({ ...base }, pizza, food, Math.random);
    expect(r.impostors).toHaveLength(2);
    r.cards.forEach((c, i) =>
      expect(c.kind).toBe(r.impostors.includes(i) ? "impostor" : "word"),
    );
    expect(r.cards.filter((c) => c.kind === "word")[0]).toEqual({
      kind: "word",
      word: "Pizza",
    });
  });

  it("should pick distinct impostors and a starter among all players", () => {
    for (let k = 0; k < 50; k++) {
      const r = createRound(base, pizza, food, Math.random);
      expect(new Set(r.impostors).size).toBe(2);
      expect(r.starter).toBeGreaterThanOrEqual(0);
      expect(r.starter).toBeLessThan(players.length);
    }
  });

  it("should show the clue that matches the hint mode", () => {
    const at = (hint: "none" | "related" | "category" | "similar") => {
      const r = createRound({ ...base, hint }, pizza, food, () => 0);
      return r.cards.find((_, i) => r.impostors.includes(i));
    };
    expect(at("none")).toEqual({ kind: "impostor", clue: null });
    expect(at("related")).toEqual({ kind: "impostor", clue: "Horno" });
    expect(at("category")).toEqual({ kind: "impostor", clue: "Comida" });
    expect(at("similar")).toEqual({ kind: "word", word: "Empanada" });
  });

  it("should resolve a random impostor count between 1 and the maximum", () => {
    const counts = new Set<number>();
    for (let k = 0; k < 200; k++)
      counts.add(
        createRound({ ...base, impostors: "random" }, pizza, food, Math.random)
          .impostors.length,
      );
    expect([...counts].sort()).toEqual([1, 2]);
  });

  it("should keep the count secret only when it was drawn at random", () => {
    const at = (impostors: ImpostorCount) =>
      createRound({ ...base, impostors }, pizza, food, Math.random).secretCount;
    expect(at("random")).toBe(true);
    expect(at(1)).toBe(false);
  });

  it("should clamp the impostor count when there are fewer players", () => {
    const r = createRound(
      { ...base, players: ["A", "B", "C"], impostors: 5 },
      pizza,
      food,
      Math.random,
    );
    expect(r.impostors).toHaveLength(1);
  });
});
