/** One secret word. `hint` is a related word for the impostor; `similar` is the decoy word for the "parecida" mode. */
export type Entry = { word: string; hint: string; similar: string };

export type Theme = {
  id: string;
  name: string;
  entries: readonly Entry[];
  /** Adult themes are opt-in: off by default and outside "Todas". */
  adult?: boolean;
};
