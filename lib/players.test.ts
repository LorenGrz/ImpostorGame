import { describe, expect, it } from "vitest";
import { addPlayer, moveItem, removePlayer, resolveNames } from "./players";

describe("moveItem", () => {
  it("should move an item down or up and keep the rest in order", () => {
    expect(moveItem(["a", "b", "c", "d"], 0, 2)).toEqual(["b", "c", "a", "d"]);
    expect(moveItem(["a", "b", "c", "d"], 3, 1)).toEqual(["a", "d", "b", "c"]);
  });

  it("should return the same order when the target is the same or out of range", () => {
    expect(moveItem(["a", "b"], 1, 1)).toEqual(["a", "b"]);
    expect(moveItem(["a", "b"], 0, 9)).toEqual(["b", "a"]);
    expect(moveItem(["a", "b"], 1, -3)).toEqual(["b", "a"]);
  });
});

describe("players", () => {
  it("should never repeat a default name when a numbered player was removed", () => {
    const list = addPlayer([
      { id: 1, name: "Jugador 1" },
      { id: 3, name: "Jugador 3" },
      { id: 4, name: "Jugador 4" },
    ]);
    expect(list[3]).toEqual({ id: 5, name: "Jugador 2" });
  });

  it("should add a player with a fresh id and a numbered name", () => {
    const list = addPlayer([
      { id: 4, name: "Ana" },
      { id: 1, name: "Beto" },
    ]);
    expect(list[2]).toEqual({ id: 5, name: "Jugador 1" });
  });

  it("should remove a player by id", () => {
    expect(
      removePlayer(
        [
          { id: 1, name: "A" },
          { id: 2, name: "B" },
        ],
        1,
      ),
    ).toEqual([{ id: 2, name: "B" }]);
  });

  it("should give a blank name the lowest Jugador N nobody shows", () => {
    expect(
      resolveNames([
        { id: 1, name: "  " },
        { id: 2, name: "Jugador 1" },
        { id: 3, name: "" },
      ]),
    ).toEqual(["Jugador 2", "Jugador 1", "Jugador 3"]);
  });

  it("should number a typed name that repeats, ignoring case and spaces", () => {
    expect(
      resolveNames([
        { id: 1, name: "Ana" },
        { id: 2, name: " ana " },
        { id: 3, name: "Ana" },
      ]),
    ).toEqual(["Ana", "ana 2", "Ana 3"]);
  });

  it("should not repeat a shown name when a player was cleared before adding one", () => {
    const list = addPlayer([
      { id: 1, name: "" },
      { id: 2, name: "Jugador 2" },
      { id: 3, name: "Jugador 3" },
    ]);
    expect(new Set(resolveNames(list)).size).toBe(4);
    expect(list[3]?.name).toBe("Jugador 4");
  });
});
