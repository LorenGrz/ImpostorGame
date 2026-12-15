import { maxImpostors, type HintMode } from "@/lib/round";
import { MAX_MINUTES, type Settings } from "@/lib/storage";
import type { Theme } from "@/lib/words/types";
import { InstallButton } from "./InstallButton";
import { PlayerList } from "./PlayerList";
import { Button, Section, Stepper } from "./ui";

const HINTS: { id: HintMode; title: string; text: string }[] = [
  { id: "none", title: "Sin pista", text: "Solo sabe que es impostor" },
  {
    id: "related",
    title: "Relacionada",
    text: "Ve una palabra que se relaciona",
  },
  { id: "category", title: "Temática", text: "Ve de qué temática es" },
  {
    id: "similar",
    title: "Parecida",
    text: "Recibe otra palabra y no sabe que es impostor",
  },
];

type Props = {
  settings: Settings;
  themes: readonly Theme[];
  onChange: (s: Settings) => void;
  onPlay: () => void;
};

export function Setup({ settings: s, themes, onChange, onPlay }: Props) {
  const set = (patch: Partial<Settings>) => onChange({ ...s, ...patch });
  const max = maxImpostors(s.players.length);
  const count = s.impostors === "random" ? null : Math.min(s.impostors, max);
  const regular = themes.filter((t) => !t.adult);
  const adult = themes.filter((t) => t.adult);
  const all = regular.every((t) => s.themes.includes(t.id));

  const toggleTheme = (id: string) =>
    set({
      themes: themes
        .map((t) => t.id)
        .filter((t) => (t === id) !== s.themes.includes(t)),
    });

  const chip = (on: boolean) =>
    `h-11 rounded-full px-4 text-base font-medium transition-[transform,background-color,color] duration-150 active:scale-95 ${
      on ? "bg-paper text-night" : "bg-table text-chalk"
    }`;

  return (
    <div className="flex min-h-dvh flex-col">
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-10 px-5 pt-[max(2rem,env(safe-area-inset-top))] pb-36">
        <header className="flex flex-col gap-1">
          <h1 className="text-5xl font-extrabold tracking-tight [font-stretch:80%]">
            Impostor
          </h1>
          <p className="text-chalk">
            Todos reciben la misma palabra menos el impostor. Pasen el celu y
            descúbranlo.
          </p>
        </header>

        <Section title="Jugadores" aside={`${s.players.length} en la ronda`}>
          <PlayerList
            players={s.players}
            feedback={s.sound}
            onChange={(players) => set({ players })}
          />
          <p className="text-sm text-chalk">
            Ordenalos como están sentados: el celu se pasa en ese orden.
          </p>
        </Section>

        <Section
          title="Impostores"
          aside={`Hasta ${max} con ${s.players.length}`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Stepper
              label="impostores"
              value={count ?? "?"}
              onDown={() => count && set({ impostors: count - 1 })}
              onUp={() => count && set({ impostors: count + 1 })}
              canDown={count !== null && count > 1}
              canUp={count !== null && count < max}
            />
            <button
              type="button"
              aria-pressed={count === null}
              onClick={() => set({ impostors: count === null ? 1 : "random" })}
              className={chip(count === null)}
            >
              Al azar
            </button>
          </div>
          {count === null && (
            <p className="text-sm text-chalk">
              Nadie sabe cuántos hay: entre 1 y {max}.
            </p>
          )}
        </Section>

        <Section
          title="Temáticas"
          aside={`${s.themes.length} de ${themes.length}`}
        >
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              aria-pressed={all}
              onClick={() =>
                set({
                  themes: themes
                    .filter((t) => (t.adult ? s.themes.includes(t.id) : !all))
                    .map((t) => t.id),
                })
              }
              className={chip(all)}
            >
              Todas
            </button>
            {regular.map((t) => (
              <button
                key={t.id}
                type="button"
                aria-pressed={s.themes.includes(t.id)}
                onClick={() => toggleTheme(t.id)}
                className={chip(s.themes.includes(t.id))}
              >
                {t.name}
              </button>
            ))}
          </div>
          {adult.length > 0 && (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-line pt-3">
              {adult.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  aria-pressed={s.themes.includes(t.id)}
                  onClick={() => toggleTheme(t.id)}
                  className={chip(s.themes.includes(t.id))}
                >
                  {t.name}
                </button>
              ))}
              <span className="text-sm text-chalk">
                Solo si todos son mayores. No entra en Todas.
              </span>
            </div>
          )}
        </Section>

        <Section title="Pista del impostor">
          <div
            role="radiogroup"
            aria-label="Pista del impostor"
            className="grid grid-cols-2 gap-2"
          >
            {HINTS.map((h) => {
              const on = s.hint === h.id;
              return (
                <button
                  key={h.id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => set({ hint: h.id })}
                  className={`flex min-h-24 flex-col items-start gap-1 rounded-2xl p-4 text-left transition-[transform,background-color] duration-150 active:scale-[0.98] ${
                    on ? "bg-paper text-night" : "bg-table"
                  }`}
                >
                  <span className="text-lg font-bold">{h.title}</span>
                  <span
                    className={`text-sm leading-snug ${on ? "text-night/70" : "text-chalk"}`}
                  >
                    {h.text}
                  </span>
                </button>
              );
            })}
          </div>
        </Section>

        <Section title="Tiempo para debatir">
          <Stepper
            label="minutos"
            value={s.minutes === 0 ? "Sin timer" : `${s.minutes} min`}
            onDown={() => set({ minutes: s.minutes - 1 })}
            onUp={() => set({ minutes: s.minutes + 1 })}
            canDown={s.minutes > 0}
            canUp={s.minutes < MAX_MINUTES}
          />
        </Section>

        <Section title="Este celu">
          <label className="flex h-14 items-center justify-between rounded-2xl bg-table px-4 text-lg font-medium">
            Sonido y vibración
            <input
              type="checkbox"
              checked={s.sound}
              onChange={(e) => set({ sound: e.target.checked })}
              className="peer sr-only"
            />
            <span
              aria-hidden
              className="relative h-7 w-12 rounded-full bg-line transition-colors peer-checked:bg-paper peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-paper after:absolute after:top-1 after:left-1 after:size-5 after:rounded-full after:bg-chalk after:transition-transform peer-checked:after:translate-x-5 peer-checked:after:bg-night"
            />
          </label>
          <InstallButton />
        </Section>
      </main>

      <div className="fixed inset-x-0 bottom-0 bg-gradient-to-t from-night from-60% to-transparent pt-8 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
        <div className="mx-auto max-w-md px-5">
          <Button onClick={onPlay} disabled={s.themes.length === 0}>
            {s.themes.length === 0 ? "Elegí al menos una temática" : "Jugar"}
          </Button>
        </div>
      </div>
    </div>
  );
}
