import { describe, expect, it } from "vitest";

import { themes } from "./index";

const norm = (value: string): string => value.trim().toLocaleLowerCase("es");

const allEntries = themes.flatMap((theme) =>
  theme.entries.map((entry) => ({ theme: theme.id, ...entry })),
);

describe("themes", () => {
  it("should have 16 themes when the bank is loaded", () => {
    expect(themes).toHaveLength(16);
  });

  it("should mark only the Picante theme as adult", () => {
    expect(themes.filter((t) => t.adult).map((t) => t.id)).toEqual(["picante"]);
  });

  it("should have unique ids and non-empty names when listing themes", () => {
    const ids = themes.map((theme) => theme.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const theme of themes) {
      expect(theme.id.trim()).not.toBe("");
      expect(theme.name.trim()).not.toBe("");
    }
  });

  it("should have at least 75 entries when reading any theme", () => {
    for (const theme of themes) {
      expect(theme.entries.length, theme.id).toBeGreaterThanOrEqual(75);
    }
  });
});

describe("entries", () => {
  it("should have non-empty trimmed fields when reading any entry", () => {
    for (const entry of allEntries) {
      for (const value of [entry.word, entry.hint, entry.similar]) {
        expect(value, `${entry.theme}/${entry.word}`).not.toBe("");
        expect(value, `${entry.theme}/${entry.word}`).toBe(value.trim());
      }
    }
  });

  it("should differ in word, hint and similar when compared case-insensitively", () => {
    for (const entry of allEntries) {
      const label = `${entry.theme}/${entry.word}`;
      expect(norm(entry.similar), label).not.toBe(norm(entry.word));
      expect(norm(entry.hint), label).not.toBe(norm(entry.word));
      expect(norm(entry.similar), label).not.toBe(norm(entry.hint));
    }
  });

  it("should not contain the word inside the hint when compared case-insensitively", () => {
    for (const entry of allEntries) {
      expect(norm(entry.hint), `${entry.theme}/${entry.word}`).not.toContain(
        norm(entry.word),
      );
    }
  });

  it("should have no duplicate words when looking within a theme", () => {
    for (const theme of themes) {
      const words = theme.entries.map((entry) => norm(entry.word));
      const duplicates = words.filter((word, i) => words.indexOf(word) !== i);
      expect(duplicates, theme.id).toEqual([]);
    }
  });

  it("should have no duplicate words when looking across themes", () => {
    const owner = new Map<string, string>();
    const clashes: string[] = [];
    for (const entry of allEntries) {
      const key = norm(entry.word);
      const previous = owner.get(key);
      if (previous !== undefined && previous !== entry.theme) {
        clashes.push(`${entry.word} (${previous}, ${entry.theme})`);
      }
      owner.set(key, entry.theme);
    }
    expect(clashes).toEqual([]);
  });
});
