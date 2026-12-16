import { useState, type CSSProperties } from "react";
import { HoldButton } from "./HoldButton";
import { Button, Screen } from "./ui";

type Props = {
  name: string;
  wasImpostor: boolean;
  /** Impostors still in; null when the count is secret. */
  impostorsLeft: number | null;
  /** The vote decided the game. */
  over: boolean;
  onContinue: () => void;
  onEnd: () => void;
};

/** Who was voted out, and what they were: shown only once the group holds to see it. */
export function Out({
  name,
  wasImpostor,
  impostorsLeft,
  over,
  onContinue,
  onEnd,
}: Props) {
  const [shown, setShown] = useState(false);
  const left =
    !wasImpostor || over
      ? null
      : impostorsLeft === null
        ? "¿Habrá otro?"
        : impostorsLeft === 1
          ? "Queda 1"
          : `Quedan ${impostorsLeft}`;
  return (
    <Screen top={null}>
      <div className="flex flex-col items-center gap-3 text-center">
        <span className="text-chalk">Eliminaron a</span>
        {shown ? (
          <>
            <span
              className={`land text-5xl font-extrabold tracking-tight text-balance [font-stretch:80%] ${
                wasImpostor ? "text-coral" : ""
              }`}
            >
              {wasImpostor ? `¡${name} era impostor!` : `${name} era civil`}
            </span>
            <span
              style={{ "--i": 1 } as CSSProperties}
              className="land text-lg text-chalk"
            >
              {wasImpostor
                ? left
                : over
                  ? "Eliminaron a un civil."
                  : "Eliminaron a un civil. El juego sigue."}
            </span>
          </>
        ) : (
          <span className="text-5xl font-extrabold tracking-tight text-balance [font-stretch:80%]">
            {name}
          </span>
        )}
      </div>

      <div className="flex w-full flex-col items-center gap-3">
        {!shown ? (
          <HoldButton
            label="Mantené para ver qué era"
            onDone={() => setShown(true)}
          />
        ) : over ? (
          <Button onClick={onEnd}>Ver el final</Button>
        ) : (
          <Button onClick={onContinue}>Seguir debatiendo</Button>
        )}
      </div>
    </Screen>
  );
}
