import { Button, HomeButton, Screen } from "./ui";

const STEPS = [
  [
    "Repartan",
    "Pasen el celu en orden. Cada uno mantiene apretada la carta para ver su palabra. El impostor no la sabe: ve una pista, la temática, nada, o una palabra parecida sin saber que es impostor.",
  ],
  [
    "Debatan",
    "Por turnos, cada uno dice una palabra relacionada sin regalar la palabra. El impostor tiene que disimular.",
  ],
  [
    "Voten",
    "Señalan todos a la vez y eliminan al más votado. La app dice si era civil o impostor; si quedan impostores, se sigue debatiendo.",
  ],
  [
    "Ganan",
    "Los civiles, si sacan a todos los impostores. Los impostores, si llegan a ser tantos como los civiles.",
  ],
] as const;

export function Rules({ onBack }: { onBack: () => void }) {
  return (
    <Screen top={<HomeButton onHome={onBack} className="ml-auto" />}>
      <div className="flex w-full flex-col gap-6">
        <h1 className="text-5xl font-extrabold tracking-tight [font-stretch:80%]">
          Reglas
        </h1>
        <ol className="flex flex-col gap-5">
          {STEPS.map(([title, text], i) => (
            <li key={title} className="flex gap-4">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-table font-bold tabular-nums">
                {i + 1}
              </span>
              <span className="flex flex-col gap-1">
                <span className="text-lg font-bold">{title}</span>
                <span className="text-chalk">{text}</span>
              </span>
            </li>
          ))}
        </ol>
      </div>
      <Button onClick={onBack}>Entendido</Button>
    </Screen>
  );
}
