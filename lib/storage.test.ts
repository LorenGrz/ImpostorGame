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
    ).toEqual({ settings: defaultSettings(ids), used: [], known: ids });
  });

  it("should add a new theme once when every theme was on", () => {
    const all = [...ids, "series"];
    const loadThemes = (themes: string[]) =>
      parseSaved({ settings: { themes }, known: ids }, all).settings.themes;
    expect(loadThemes(ids)).toEqual(all);
    expect(loadThemes(["comida"])).toEqual(["comida"]);
    // Turned off after it was added: it stays off.
    expect(
      parseSaved({ settings: { themes: ids }, known: all }, all).settings
        .themes,
    ).toEqual(ids);
  });

  it("should ignore a known theme that left the bank", () => {
    const saved = {
      settings: { themes: ["comida"] },
      known: ["comida", "viejo"],
    };
    expect(parseSaved(saved, ["comida", "series"]).settings.themes).toEqual([
      "comida",
      "series",
    ]);
  });

  it("should add Picante to settings saved before it joined Todas", () => {
    const all = [...ids, "picante"];
    expect(
      parseSaved({ settings: { themes: ids } }, all).settings.themes,
    ).toEqual(all);
    expect(
      parseSaved({ settings: { themes: ["comida"] } }, all).settings.themes,
    ).toEqual(["comida"]);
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
