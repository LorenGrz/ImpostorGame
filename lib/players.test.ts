import { describe, expect, it } from "vitest";
import { addPlayer, displayName, moveItem, removePlayer } from "./players";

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

  it("should fall back to the seat number when the name is blank", () => {
    expect(displayName({ id: 9, name: "  " }, 2)).toBe("Jugador 3");
    expect(displayName({ id: 9, name: " Ana " }, 2)).toBe("Ana");
  });
});
