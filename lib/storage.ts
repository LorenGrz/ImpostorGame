import { MAX_NAME, MAX_PLAYERS, MIN_PLAYERS, type Player } from "./players";
import type { HintMode, ImpostorCount } from "./round";

export type Settings = {
  players: Player[];
  impostors: ImpostorCount;
  /** Theme ids; empty while the group picks them ("Jugar" needs one). Stored empty, it loads as all. */
  themes: string[];
  hint: HintMode;
  /** Discussion length; 0 means no timer. */
  minutes: number;
  sound: boolean;
};

/** `known`: the theme ids that existed when this was saved, so a new theme can join "Todas" once. */
export type Saved = { settings: Settings; used: string[]; known: string[] };

export const MAX_MINUTES = 10;
const HINTS: readonly HintMode[] = ["none", "related", "category", "similar"];
const KEY = "impostor:v1";
const MAX_USED = 5000;

export const defaultSettings = (themeIds: readonly string[]): Settings => ({
  players: [1, 2, 3, 4].map((id) => ({ id, name: `Jugador ${id}` })),
  impostors: 1,
  themes: [...themeIds],
  hint: "related",
  minutes: 3,
  sound: true,
});

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null;

const isInt = (v: unknown, min: number, max: number): v is number =>
  Number.isInteger(v) && (v as number) >= min && (v as number) <= max;

function parsePlayers(v: unknown): Player[] | null {
  if (!Array.isArray(v) || v.length < MIN_PLAYERS || v.length > MAX_PLAYERS)
    return null;
  const players: Player[] = [];
  for (const p of v) {
    if (!isRecord(p) || !isInt(p.id, 1, 1e6) || typeof p.name !== "string")
      return null;
    players.push({ id: p.id, name: p.name.slice(0, MAX_NAME) });
  }
  return new Set(players.map((p) => p.id)).size === players.length
    ? players
    : null;
}

/** Narrows whatever is in storage to valid data; anything unknown falls back to the default. */
export function parseSaved(raw: unknown, themeIds: readonly string[]): Saved {
  const r = isRecord(raw) ? raw : {};
  const s = isRecord(r.settings) ? r.settings : {};
  const d = defaultSettings(themeIds);
  const known = Array.isArray(r.known)
    ? r.known.filter((k): k is string => typeof k === "string")
    : // Saved before `known` existed, when Picante was outside "Todas" (ADR 0012).
      themeIds.filter((id) => id !== "picante");
  const picked = Array.isArray(s.themes) ? s.themes : [];
  const hadAll = known.every(
    (id) => !themeIds.includes(id) || picked.includes(id),
  );
  const themes = themeIds.filter(
    (id) => picked.includes(id) || (hadAll && !known.includes(id)),
  );
  return {
    settings: {
      players: parsePlayers(s.players) ?? d.players,
      impostors:
        s.impostors === "random" || isInt(s.impostors, 1, MAX_PLAYERS)
          ? s.impostors
          : d.impostors,
      themes: themes.length > 0 ? themes : d.themes,
      hint: HINTS.find((h) => h === s.hint) ?? d.hint,
      minutes: isInt(s.minutes, 0, MAX_MINUTES) ? s.minutes : d.minutes,
      sound: typeof s.sound === "boolean" ? s.sound : d.sound,
    },
    used: Array.isArray(r.used)
      ? r.used
          .filter((k): k is string => typeof k === "string")
          .slice(-MAX_USED)
      : [],
    known: [...themeIds],
  };
}

export function load(themeIds: readonly string[]): Saved {
  let raw: unknown = null;
  try {
    raw = JSON.parse(localStorage.getItem(KEY) ?? "null");
  } catch {
    // corrupted storage: start fresh
  }
  return parseSaved(raw, themeIds);
}

export function save(saved: Saved): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(saved));
  } catch {
    // storage full or blocked: settings just aren't kept
  }
}
