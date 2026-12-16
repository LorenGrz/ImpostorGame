import { describe, expect, it } from "vitest";
import { defaultSettings, parseSaved } from "./storage";

const ids = ["comida", "animales"];

describe("parseSaved", () => {
  it("should fall back to defaults when stored data is missing or invalid", () => {
    expect(parseSaved(null, ids).settings).toEqual(defaultSettings(ids));
    expect(
      parseSaved(
        {
          settings: {
            players: [{ id: 1, name: "A" }],
            impostors: 0,
            themes: ["nope"],
            hint: "x",
            minutes: 11,
            sound: "yes",
          },
          used: "x",
        },
        ids,
      ),
    ).toEqual({ settings: defaultSettings(ids), used: [], version: 2 });
  });

  it("should reset the themes to all once for saves from before Picante joined", () => {
    const all = [...ids, "picante"];
    const load = (raw: object) => parseSaved(raw, all).settings.themes;
    expect(load({ settings: { themes: ["comida"] } })).toEqual(all);
    expect(load({ settings: { themes: ["comida"] }, version: 2 })).toEqual([
      "comida",
    ]);
  });

  it("should keep valid settings and drop unknown themes", () => {
    const players = [
      { id: 1, name: "Ana" },
      { id: 2, name: "Beto" },
      { id: 3, name: "Caro" },
    ];
    const saved = parseSaved(
      {
        settings: {
          players,
          impostors: "random",
          themes: ["animales", "viejo"],
          hint: "similar",
          minutes: 0,
          sound: false,
        },
        used: ["comida:Pizza", 3],
        version: 2,
      },
      ids,
    );
    expect(saved.settings).toEqual({
      players,
      impostors: "random",
      themes: ["animales"],
      hint: "similar",
      minutes: 0,
      sound: false,
    });
    expect(saved.used).toEqual(["comida:Pizza"]);
  });

  it("should reject repeated player ids and cut names to 20 characters", () => {
    const p = (id: number, name = "A") => ({ id, name });
    const parse = (players: unknown) =>
      parseSaved({ settings: { players } }, ids).settings.players;
    expect(parse([p(1), p(1), p(2)])).toEqual(defaultSettings(ids).players);
    expect(parse([p(1), p(2), p(3, "x".repeat(40))]).at(2)?.name).toHaveLength(
      20,
    );
  });
});
