import type { CSSProperties } from "react";
import type { Round } from "@/lib/round";
import { Screen } from "./Pass";
import { Button } from "./ui";

type Props = { round: Round; onAgain: () => void; onSettings: () => void };

export function Reveal({ round, onAgain, onSettings }: Props) {
  const many = round.impostors.length > 1;
  const after = round.impostors.length;
  return (
    <Screen top={null}>
      <div className="flex flex-col items-center gap-3 text-center">
        <span className="land text-chalk">
          {many ? "Los impostores eran" : "El impostor era"}
        </span>
        {round.impostors.map((i, k) => (
          <span
            key={i}
            style={{ "--i": k + 1 } as CSSProperties}
            className="land text-5xl font-extrabold tracking-tight text-balance text-coral [font-stretch:80%]"
          >
            {round.players[i]}
          </span>
        ))}
      </div>

      <dl
        style={{ "--i": after + 2 } as CSSProperties}
        className="land grid w-full grid-cols-2 gap-2 text-center"
      >
        <Fact
          label="La palabra"
          value={round.entry.word}
          wide={round.hint === "none"}
        />
        {round.hint === "related" && (
          <Fact label="Su pista" value={round.entry.hint} />
        )}
        {round.hint === "category" && (
          <Fact label="Su temática" value={round.theme} />
        )}
        {round.hint === "similar" && (
          <Fact label="Su palabra" value={round.entry.similar} />
        )}
      </dl>

      <div
        style={{ "--i": after + 3 } as CSSProperties}
        className="land flex w-full flex-col gap-3"
      >
        <Button onClick={onAgain}>Otra ronda</Button>
        <Button variant="quiet" onClick={onSettings}>
          Cambiar jugadores o reglas
        </Button>
      </div>
    </Screen>
  );
}

function Fact({
  label,
  value,
  wide,
}: {
  label: string;
  value: string;
  wide?: boolean;
}) {
  return (
    <div
      className={`flex flex-col gap-1 rounded-2xl bg-table p-4 ${wide ? "col-span-2" : ""}`}
    >
      <dt className="text-sm text-chalk">{label}</dt>
      <dd className="text-2xl font-bold text-balance">{value}</dd>
    </div>
  );
}
