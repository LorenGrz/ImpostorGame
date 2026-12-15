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

const key = (name: string) => name.toLocaleLowerCase("es");

/**
 * The one place that decides the names shown in the game: typed names are kept (a repeated one gets
 * " 2", " 3"…), blank ones take the lowest free "Jugador N". No two players ever show the same name.
 */
export function resolveNames(players: readonly Player[]): string[] {
  const taken = new Set<string>();
  const typed = players.map((p) => {
    const base = p.name.trim();
    if (!base) return null;
    let name = base;
    for (let k = 2; taken.has(key(name)); k++) name = `${base} ${k}`;
    taken.add(key(name));
    return name;
  });
  let n = 1;
  return typed.map((name) => {
    if (name !== null) return name;
    while (taken.has(key(`Jugador ${n}`))) n++;
    taken.add(key(`Jugador ${n}`));
    return `Jugador ${n}`;
  });
}

/** Adds a player named after the next free "Jugador N", counting the names shown, not just the stored ones. */
export function addPlayer(list: readonly Player[]): Player[] {
  const id = Math.max(0, ...list.map((p) => p.id)) + 1;
  const names = resolveNames([...list, { id, name: "" }]);
  return [...list, { id, name: names[names.length - 1] ?? "" }];
}

export const removePlayer = (list: readonly Player[], id: number): Player[] =>
  list.filter((p) => p.id !== id);
