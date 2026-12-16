import type { Entry, Theme } from "./words/types";

export type HintMode = "none" | "related" | "category" | "similar";
export type ImpostorCount = number | "random";

/** What one player sees when holding the card. In "similar" mode the impostor gets a decoy word card. */
export type Card =
  { kind: "word"; word: string } | { kind: "impostor"; clue: string | null };

export type Round = {
  players: readonly string[];
  entry: Entry;
  theme: string;
  hint: HintMode;
  cards: Card[];
  /** Player indexes, ascending. */
  impostors: number[];
  starter: number;
  /** The group picked "Al azar": the app never says how many impostors there are. */
  secretCount: boolean;
};

type RoundSettings = {
  players: readonly string[];
  impostors: ImpostorCount;
  hint: HintMode;
};

/** Impostors must stay fewer than the rest: 3-4 players → 1, 5-6 → 2, 7 → 3. */
export const maxImpostors = (players: number): number =>
  Math.max(1, Math.ceil(players / 2) - 1);

const randInt = (n: number, rng: () => number) => Math.floor(rng() * n);

function impostorCard(hint: HintMode, entry: Entry, theme: Theme): Card {
  if (hint === "similar") return { kind: "word", word: entry.similar };
  const clue =
    hint === "related" ? entry.hint : hint === "category" ? theme.name : null;
  return { kind: "impostor", clue };
}

export function createRound(
  s: RoundSettings,
  entry: Entry,
  theme: Theme,
  rng: () => number,
): Round {
  const n = s.players.length;
  const max = maxImpostors(n);
  const count =
    s.impostors === "random"
      ? 1 + randInt(max, rng)
      : Math.min(s.impostors, max);
  // Draw `count` distinct players out of the seat pool.
  const pool = [...Array(n).keys()];
  const impostors = Array.from({ length: count })
    .flatMap(() => pool.splice(randInt(pool.length, rng), 1))
    .sort((a, b) => a - b);
  const fake = impostorCard(s.hint, entry, theme);
  return {
    players: s.players,
    entry,
    theme: theme.name,
    hint: s.hint,
    cards: s.players.map((_, i) =>
      impostors.includes(i) ? fake : { kind: "word", word: entry.word },
    ),
    impostors,
    starter: randInt(n, rng),
    secretCount: s.impostors === "random",
  };
}
