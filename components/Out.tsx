import type { CSSProperties } from "react";
import { Button, Screen } from "./ui";

type Props = {
  name: string;
  wasImpostor: boolean;
  /** Impostors still in; null when the count is secret. */
  impostorsLeft: number | null;
  onContinue: () => void;
};

/** Who was voted out and what they were, when the game goes on (a vote that ends it goes straight to the end). */
export function Out({ name, wasImpostor, impostorsLeft, onContinue }: Props) {
  const left =
    impostorsLeft === null
      ? "¿Habrá otro?"
      : impostorsLeft === 1
        ? "Queda 1"
        : `Quedan ${impostorsLeft}`;
  return (
    <Screen top={null}>
      {/* The verdict lands after the view has slid in. */}
      <div className="contents [--land-at:420ms]">
        <div className="flex flex-col items-center gap-3 text-center">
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
            {wasImpostor ? left : "Eliminaron a un civil. El juego sigue."}
          </span>
        </div>
        <Button onClick={onContinue}>Seguir debatiendo</Button>
      </div>
    </Screen>
  );
}
