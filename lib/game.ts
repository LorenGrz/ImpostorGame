import type { Round } from "./round";

/** A round being played: the deal plus who has been voted out, in order. */
export type Game = { round: Round; out: readonly number[] };
export type Winner = "civilians" | "impostors";
export type Elimination = {
  game: Game;
  wasImpostor: boolean;
  /** Impostors still in; null when the group chose not to know how many there are. */
  impostorsLeft: number | null;
};

export const startGame = (round: Round): Game => ({ round, out: [] });

/** Seats still in the game, in list order. */
export const alive = (g: Game): number[] =>
  g.round.players.map((_, i) => i).filter((i) => !g.out.includes(i));

export const isImpostor = (g: Game, seat: number): boolean =>
  g.round.impostors.includes(seat);

const impostorsIn = (g: Game) =>
  alive(g).filter((i) => isImpostor(g, i)).length;

/** Civilians win when no impostor is left; impostors when they match the civilians left. */
export function winner(g: Game): Winner | null {
  const impostors = impostorsIn(g);
  if (impostors === 0) return "civilians";
  if (impostors >= alive(g).length - impostors) return "impostors";
  return null;
}

export function eliminate(g: Game, seat: number): Elimination {
  if (!alive(g).includes(seat))
    throw new Error(`Seat ${seat} is not in the game`);
  const game = { round: g.round, out: [...g.out, seat] };
  return {
    game,
    wasImpostor: isImpostor(g, seat),
    impostorsLeft: g.round.secretCount ? null : impostorsIn(game),
  };
}

/** Who opens the next debate: anyone still in. */
export function pickStarter(g: Game, rng: () => number): number {
  const live = alive(g);
  const seat = live[Math.floor(rng() * live.length)];
  if (seat === undefined) throw new Error("No players left");
  return seat;
}
