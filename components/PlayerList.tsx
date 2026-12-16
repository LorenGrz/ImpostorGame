import { useRef, useState } from "react";
import { buzz } from "@/lib/sound";
import {
  addPlayer,
  MAX_NAME,
  MAX_PLAYERS,
  MIN_PLAYERS,
  moveItem,
  removePlayer,
  resolveNames,
  type Player,
} from "@/lib/players";

/** Row height plus the gap between rows; rows are fixed-height so a drag maps to a slot. */
const ROW = 60;
const EDGE = 90;

type Drag = { from: number; dy: number };

type Props = {
  players: Player[];
  onChange: (players: Player[]) => void;
  feedback: boolean;
};

export function PlayerList({ players, onChange, feedback }: Props) {
  const [drag, setDrag] = useState<Drag | null>(null);
  const start = useRef({ y: 0, scroll: 0 });
  const last = players.length - 1;
  const shown = resolveNames(players);
  const to = drag
    ? Math.min(last, Math.max(0, drag.from + Math.round(drag.dy / ROW)))
    : -1;

  const offset = (i: number) => {
    if (!drag) return 0;
    if (i === drag.from) return drag.dy;
    if (drag.from < i && i <= to) return -ROW;
    if (to <= i && i < drag.from) return ROW;
    return 0;
  };

  const rename = (id: number, name: string) =>
    onChange(players.map((p) => (p.id === id ? { ...p, name } : p)));

  return (
    <div className="flex flex-col gap-3">
      <ol className="relative flex flex-col gap-2">
        {players.map((p, i) => {
          const dragging = drag?.from === i;
          return (
            <li
              key={p.id}
              style={{ transform: `translateY(${offset(i)}px)` }}
              className={`flex h-[52px] items-center gap-1 rounded-2xl bg-table pr-1 has-[input:focus]:ring-1 has-[input:focus]:ring-chalk/50 ${
                dragging
                  ? "relative z-10 shadow-[0_16px_30px_-12px_rgba(0,0,0,0.9)] ring-1 ring-chalk/40"
                  : "transition-[transform,box-shadow] duration-200 ease-out-soft"
              }`}
            >
              <button
                type="button"
                data-handle={p.id}
                aria-label={`Mover a ${shown[i] ?? ""}. Usá las flechas`}
                className="grid h-full w-12 shrink-0 cursor-grab touch-none place-items-center text-chalk active:cursor-grabbing"
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  start.current = { y: e.clientY, scroll: window.scrollY };
                  setDrag({ from: i, dy: 0 });
                  if (feedback) buzz(10);
                }}
                onPointerMove={(e) => {
                  if (!drag) return;
                  // shortcut: scrolls only while the finger moves near an edge; add a rAF loop if long lists feel slow.
                  if (e.clientY < EDGE) window.scrollBy(0, -10);
                  else if (e.clientY > window.innerHeight - EDGE)
                    window.scrollBy(0, 10);
                  const dy =
                    e.clientY -
                    start.current.y +
                    window.scrollY -
                    start.current.scroll;
                  setDrag({ from: drag.from, dy });
                }}
                onPointerUp={() => {
                  if (!drag) return;
                  if (to !== drag.from)
                    onChange(moveItem(players, drag.from, to));
                  setDrag(null);
                  if (feedback) buzz(10);
                }}
                onPointerCancel={() => setDrag(null)}
                onKeyDown={(e) => {
                  const dir =
                    e.key === "ArrowUp" ? -1 : e.key === "ArrowDown" ? 1 : 0;
                  if (!dir || i + dir < 0 || i + dir > last) return;
                  e.preventDefault();
                  onChange(moveItem(players, i, i + dir));
                  // Moving a focused node down blurs it; put focus back on the same handle.
                  const id = String(p.id);
                  requestAnimationFrame(() =>
                    document
                      .querySelector<HTMLElement>(`[data-handle="${id}"]`)
                      ?.focus(),
                  );
                }}
              >
                <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
                  {[3, 8, 13].map((y) =>
                    [5, 11].map((x) => (
                      <circle
                        key={`${x}${y}`}
                        cx={x}
                        cy={y}
                        r="1.6"
                        fill="currentColor"
                      />
                    )),
                  )}
                </svg>
              </button>
              <input
                value={p.name}
                maxLength={MAX_NAME}
                placeholder={shown[i]}
                aria-label={`Nombre del jugador ${i + 1}`}
                enterKeyHint="done"
                autoComplete="off"
                onChange={(e) => rename(p.id, e.target.value)}
                onFocus={(e) => e.currentTarget.select()}
                className="h-full min-w-0 flex-1 bg-transparent text-lg font-medium outline-none placeholder:text-chalk/60"
              />
              <button
                type="button"
                aria-label={`Sacar a ${shown[i] ?? ""}`}
                disabled={players.length <= MIN_PLAYERS}
                onClick={() => onChange(removePlayer(players, p.id))}
                className="grid size-11 shrink-0 place-items-center rounded-xl text-2xl text-chalk transition-transform active:scale-90 disabled:opacity-25"
              >
                ×
              </button>
            </li>
          );
        })}
      </ol>
      <button
        type="button"
        disabled={players.length >= MAX_PLAYERS}
        onClick={() => onChange(addPlayer(players))}
        className="h-[52px] rounded-2xl border border-dashed border-line text-lg font-medium text-chalk transition-transform active:scale-[0.98] disabled:opacity-40"
      >
        Agregar jugador
      </button>
    </div>
  );
}
