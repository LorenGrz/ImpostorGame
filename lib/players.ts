export type Player = { id: number; name: string };

export const MIN_PLAYERS = 3;
export const MAX_PLAYERS = 20;
export const MAX_NAME = 20;

/** Moves `list[from]` to position `to` (clamped to the list). */
export function moveItem<T>(list: readonly T[], from: number, to: number): T[] {
  const next = [...list];
  const moved = next.splice(from, 1);
  next.splice(Math.min(Math.max(to, 0), next.length), 0, ...moved);
  return next;
}

export const addPlayer = (list: readonly Player[]): Player[] => [
  ...list,
  {
    id: Math.max(0, ...list.map((p) => p.id)) + 1,
    name: `Jugador ${list.length + 1}`,
  },
];

export const removePlayer = (list: readonly Player[], id: number): Player[] =>
  list.filter((p) => p.id !== id);

export const displayName = (p: Player, seat: number): string =>
  p.name.trim() || `Jugador ${seat + 1}`;
