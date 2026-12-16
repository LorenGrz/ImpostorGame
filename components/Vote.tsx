import { useState } from "react";
import { alive, type Game } from "@/lib/game";
import { HoldButton } from "./HoldButton";
import { Button, ExitButton, Screen } from "./ui";

type Props = {
  game: Game;
  onEliminate: (seat: number) => void;
  onTie: () => void;
  onEnd: () => void;
  onExit: () => void;
};

/** The group votes out loud; here they tap the most voted and confirm with a hold. */
export function Vote({ game, onEliminate, onTie, onEnd, onExit }: Props) {
  const [chosen, setChosen] = useState<number | null>(null);
  const name = chosen === null ? undefined : game.round.players[chosen];
  return (
    <Screen top={<ExitButton onExit={onExit} />}>
      <div className="flex flex-col items-center gap-1 text-center">
        <span className="text-4xl font-extrabold tracking-tight [font-stretch:85%]">
          ¿A quién votaron?
        </span>
        <span className="text-chalk">Tocá al más votado.</span>
      </div>

      <div
        role="radiogroup"
        aria-label="Jugadores"
        className="flex w-full flex-wrap justify-center gap-2"
      >
        {alive(game).map((seat) => (
          <button
            key={seat}
            type="button"
            role="radio"
            aria-checked={chosen === seat}
            onClick={() => setChosen(seat)}
            className={`h-12 rounded-full px-5 text-lg font-semibold transition-[transform,background-color] duration-150 active:scale-95 ${
              chosen === seat ? "bg-coral text-night" : "bg-table text-paper"
            }`}
          >
            {game.round.players[seat]}
          </button>
        ))}
      </div>

      <div className="flex w-full flex-col items-center gap-3">
        {chosen === null || name === undefined ? (
          <Button disabled>Elegí a quién votaron</Button>
        ) : (
          <HoldButton
            key={chosen}
            label={`Mantené para eliminar a ${name}`}
            onDone={() => onEliminate(chosen)}
          />
        )}
        <Button variant="quiet" onClick={onTie}>
          Empate, nadie sale
        </Button>
        <button
          type="button"
          onClick={onEnd}
          className="h-11 px-3 text-sm text-chalk underline underline-offset-4"
        >
          Terminar y revelar
        </button>
      </div>
    </Screen>
  );
}
