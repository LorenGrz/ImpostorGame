import type { Entry, Theme } from "./words/types";

const keyOf = (theme: Theme, entry: Entry) => `${theme.id}:${entry.word}`;

/** Draws a word from the chosen themes that was not used yet; when none is left, those themes start over. */
export function draw(
  themes: readonly Theme[],
  used: readonly string[],
  rng: () => number,
): { entry: Entry; theme: Theme; used: string[] } {
  const all = themes.flatMap((theme) =>
    theme.entries.map((entry) => ({ entry, theme, key: keyOf(theme, entry) })),
  );
  const usedSet = new Set(used);
  let fresh = all.filter((c) => !usedSet.has(c.key));
  let history = [...used];
  if (fresh.length === 0) {
    const keys = new Set(all.map((c) => c.key));
    history = history.filter((k) => !keys.has(k));
    fresh = all;
  }
  const pick = fresh[Math.floor(rng() * fresh.length)];
  if (!pick) throw new Error("The chosen themes have no words");
  return { entry: pick.entry, theme: pick.theme, used: [...history, pick.key] };
}
