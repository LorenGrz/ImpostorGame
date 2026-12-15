import { describe, expect, it } from "vitest";
import { draw } from "./deck";
import type { Theme } from "./words/types";

const t = (id: string, ...words: string[]): Theme => ({
  id,
  name: id,
  entries: words.map((word) => ({ word, hint: "h", similar: "s" })),
});
const themes = [t("a", "Uno", "Dos"), t("b", "Tres")];

describe("draw", () => {
  it("should not repeat a word until every word of the chosen themes was used", () => {
    let used: string[] = [];
    const seen = new Set<string>();
    for (let i = 0; i < 3; i++) {
      const d = draw(themes, used, Math.random);
      seen.add(d.entry.word);
      used = d.used;
    }
    expect(seen).toEqual(new Set(["Uno", "Dos", "Tres"]));
  });

  it("should start the deck over when it runs out and keep other themes' history", () => {
    const used = ["a:Uno", "a:Dos", "b:Tres", "z:Otra"];
    const d = draw(themes.slice(0, 1), used, () => 0);
    expect(d.entry.word).toBe("Uno");
    expect(d.used).toEqual(["b:Tres", "z:Otra", "a:Uno"]);
  });

  it("should return the theme the word belongs to", () => {
    const d = draw(themes, ["a:Uno", "a:Dos"], Math.random);
    expect(d.theme.id).toBe("b");
  });
});
