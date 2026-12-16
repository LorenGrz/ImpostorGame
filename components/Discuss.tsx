import { useEffect, useRef, useState } from "react";
import { isImpostor, type Game } from "@/lib/game";
import { buzz, play } from "@/lib/sound";
import {
  addTime,
  left,
  pause,
  resume,
  startTimer,
  type Timer,
} from "@/lib/timer";
import { Button, ExitButton, Screen } from "./ui";

type Props = {
  game: Game;
  /** Seat that opens this debate. */
  starter: number;
  minutes: number;
  feedback: boolean;
  onVote: () => void;
  onExit: () => void;
};

const R = 108;
const C = 2 * Math.PI * R;

const clock = (ms: number) => {
  const s = Math.ceil(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

export function Discuss({
  game,
  starter,
  minutes,
  feedback,
  onVote,
  onExit,
}: Props) {
  const { round } = game;
  const out = game.out
    .map(
      (i) =>
        `${round.players[i]} (${isImpostor(game, i) ? "impostor" : "civil"})`,
    )
    .join(", ");
  const total = minutes * 60_000;
  const [now, setNow] = useState(() => Date.now());
  // The debate starts counting as soon as it opens; tapping the clock pauses it.
  const [timer, setTimer] = useState<Timer>(() =>
    minutes > 0 ? startTimer(total, now) : { running: false, left: total },
  );
  const [goal, setGoal] = useState(total);
  const alerted = useRef(false);
  const ms = left(timer, now);
  const done = minutes > 0 && ms === 0;

  // The interval is the outside system: it ticks only while the timer runs.
  useEffect(() => {
    if (!timer.running) return;
    const id = setInterval(() => {
      const t = Date.now();
      setNow(t);
      if (left(timer, t) === 0 && !alerted.current) {
        alerted.current = true;
        if (feedback) {
          play("end");
          buzz([200, 100, 200]);
        }
      }
    }, 250);
    return () => clearInterval(id);
  }, [timer, feedback]);

  const toggle = () => {
    const t = Date.now();
    setNow(t);
    setTimer(timer.running ? pause(timer, t) : resume(timer, t));
  };

  const more = () => {
    const t = Date.now();
    alerted.current = false;
    setNow(t);
    setGoal(Math.max(goal, left(timer, t) + 30_000));
    setTimer(addTime(timer, 30_000, t));
  };

  return (
    <Screen top={<ExitButton onExit={onExit} />}>
      <div className="flex flex-col items-center gap-1 text-center">
        <span className="text-chalk">Empieza</span>
        <span className="text-4xl font-extrabold tracking-tight text-balance [font-stretch:85%]">
          {round.players[starter]}
        </span>
        <span className="mt-2 max-w-64 text-sm text-chalk">
          Cada uno dice una palabra relacionada, en orden.
        </span>
        {out && (
          <span className="mt-1 max-w-72 text-sm text-chalk">
            Afuera: {out}
          </span>
        )}
      </div>

      {minutes > 0 ? (
        <div className="flex flex-col items-center gap-4">
          <button
            type="button"
            onClick={toggle}
            disabled={done}
            aria-label={timer.running ? "Pausar" : "Arrancar el tiempo"}
            className="relative grid size-64 place-items-center rounded-full transition-transform active:scale-[0.98]"
          >
            <svg
              viewBox="0 0 240 240"
              className="absolute inset-0 -rotate-90"
              aria-hidden
            >
              <circle
                cx="120"
                cy="120"
                r={R}
                fill="none"
                strokeWidth="6"
                className="stroke-table"
              />
              <circle
                cx="120"
                cy="120"
                r={R}
                fill="none"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={C}
                strokeDashoffset={C * (1 - ms / goal)}
                className={`transition-[stroke-dashoffset] duration-300 ease-linear ${
                  ms <= 10_000 ? "stroke-coral" : "stroke-paper"
                }`}
              />
            </svg>
            <span className="flex flex-col items-center">
              <span
                className={`text-6xl font-bold tabular-nums ${done ? "text-coral" : ""}`}
              >
                {done ? "¡Tiempo!" : clock(ms)}
              </span>
              <span className="text-sm text-chalk">
                {done
                  ? ""
                  : timer.running
                    ? "Tocá para pausar"
                    : "Tocá para arrancar"}
              </span>
            </span>
          </button>
          <button
            type="button"
            onClick={more}
            className="h-11 rounded-full bg-table px-5 font-medium transition-transform active:scale-95"
          >
            +30 segundos
          </button>
        </div>
      ) : (
        <p className="max-w-64 text-center text-lg text-chalk">
          Debatan sin apuro y, cuando estén listos, voten.
        </p>
      )}

      <div className="flex w-full flex-col items-center gap-3">
        <p className={`text-center ${done ? "text-paper" : "text-chalk"}`}>
          Voten señalando todos a la vez.
        </p>
        <Button
          onClick={onVote}
          className={
            done ? "ring-4 ring-coral/70 ring-offset-4 ring-offset-night" : ""
          }
        >
          Votar
        </Button>
      </div>
    </Screen>
  );
}
