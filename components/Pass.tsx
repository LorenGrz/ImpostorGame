import type { CSSProperties } from "react";
import type { Round } from "@/lib/round";
import { HoldCard } from "./HoldCard";
import { Button, ExitButton, Screen } from "./ui";

type Props = {
  round: Round;
  index: number;
  seen: boolean;
  onOpen: () => void;
  onNext: () => void;
  onExit: () => void;
};

export function Pass({ round, index, seen, onOpen, onNext, onExit }: Props) {
  const card = round.cards[index];
  if (!card) return null;
  const total = round.players.length;
  const next = round.players[index + 1];
  const left = total - index - 1;
  const starter = round.players[round.starter];
  // Once the holder opens the card, the header already points to whoever comes next.
  const turn = seen ? index + 1 : index;
  // The deck gets shallower with every pass; with many left the edges get thinner.
  const depth = Math.min(9 * left, 12 + 2 * left);
  const step = depth / Math.max(left, 1);
  return (
    <Screen
      top={
        <>
          <ExitButton onExit={onExit} />
          <span className="text-chalk tabular-nums">
            {index + 1} de {total}
          </span>
        </>
      }
    >
      <div className="flex flex-col items-center gap-1 text-center">
        <span className="text-chalk">
          {turn < total ? "Pasale el celu a" : "Empieza"}
        </span>
        <span
          key={turn}
          className="name-in text-4xl font-extrabold tracking-tight text-balance [font-stretch:85%]"
        >
          {round.players[turn] ?? starter}
        </span>
      </div>
      {/* The deck: the cards still to deal peek under this one, and the used one flies off. */}
      <div className="relative w-full max-w-[19rem]">
        {Array.from({ length: left }, (_, i) => (
          <span
            key={i}
            data-deck
            aria-hidden="true"
            style={{ "--k": i + 1, "--step": step } as CSSProperties}
            className="deck-card absolute inset-0 rounded-[1.75rem]"
          />
        ))}
        <div
          key={index}
          className={index > 0 ? "deal-in relative" : "relative"}
        >
          <HoldCard card={card} hint={round.hint} seen={seen} onOpen={onOpen} />
        </div>
        {index > 0 && (
          <span
            key={`used-${index}`}
            data-used-card
            aria-hidden="true"
            className="card-back fly-out pointer-events-none absolute inset-0 rounded-[1.75rem] bg-paper"
          />
        )}
      </div>
      <Button disabled={!seen} onClick={onNext}>
        {!seen
          ? "Mirá tu palabra para seguir"
          : next
            ? `Listo, pasale a ${next}`
            : `Listo, empieza ${starter}`}
      </Button>
    </Screen>
  );
}
