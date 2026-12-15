import type { Round } from "@/lib/round";
import { HoldCard } from "./HoldCard";
import { Button } from "./ui";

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
        <span className="text-chalk">Pasale el celu a</span>
        <span className="text-4xl font-extrabold tracking-tight text-balance [font-stretch:85%]">
          {round.players[index]}
        </span>
      </div>
      <HoldCard key={index} card={card} hint={round.hint} onOpen={onOpen} />
      <Button disabled={!seen} onClick={onNext}>
        {!seen
          ? "Mirá tu palabra para seguir"
          : next
            ? `Listo, pasale a ${next}`
            : "Listo, a debatir"}
      </Button>
    </Screen>
  );
}

export function Screen({
  top,
  children,
}: {
  top: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <main className="screen-in mx-auto flex min-h-dvh w-full max-w-md flex-col px-5 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))]">
      <div className="flex h-12 items-center justify-between">{top}</div>
      <div className="flex flex-1 flex-col items-center justify-evenly gap-6">
        {children}
      </div>
    </main>
  );
}

export function ExitButton({ onExit }: { onExit: () => void }) {
  return (
    <button
      type="button"
      onClick={onExit}
      className="-ml-3 h-11 rounded-xl px-3 text-chalk transition-transform active:scale-95"
    >
      Salir
    </button>
  );
}
