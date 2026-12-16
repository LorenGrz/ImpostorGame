import { useId, useState } from "react";
import { maxImpostors, type HintMode } from "@/lib/round";
import { MAX_MINUTES, type Settings } from "@/lib/storage";
import type { Theme } from "@/lib/words/types";
import { InstallButton } from "./InstallButton";
import { PlayerList } from "./PlayerList";
import { Button, Section, Stepper } from "./ui";

const HINTS: { id: HintMode; title: string }[] = [
  { id: "none", title: "Sin pista" },
  { id: "related", title: "Relacionada" },
  { id: "category", title: "Temática" },
  { id: "similar", title: "Parecida" },
];

type Props = {
  settings: Settings;
  themes: readonly Theme[];
  onChange: (s: Settings) => void;
  onPlay: () => void;
  onBack: () => void;
};

export function Setup({
  settings: s,
  themes,
  onChange,
  onPlay,
  onBack,
}: Props) {
  const [themesOpen, setThemesOpen] = useState(false);
  const themesId = useId();
  const set = (patch: Partial<Settings>) => onChange({ ...s, ...patch });
  const max = maxImpostors(s.players.length);
  const count = s.impostors === "random" ? null : Math.min(s.impostors, max);
  const all = themes.every((t) => s.themes.includes(t.id));
  const chosen = themes.filter((t) => s.themes.includes(t.id)).length;
  const summary = all
    ? `Todas (${themes.length})`
    : chosen === 0
      ? "Ninguna"
      : `${chosen} de ${themes.length}`;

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
        <header className="flex items-center justify-between gap-3">
          <h1 className="text-5xl font-extrabold tracking-tight [font-stretch:80%]">
            Ajustes
          </h1>
          <button
            type="button"
            aria-label="Inicio"
            onClick={onBack}
            className="-mr-2.5 grid size-11 place-items-center rounded-xl text-chalk transition-transform active:scale-95"
          >
            <svg viewBox="0 0 24 24" aria-hidden className="size-6">
              <path
                d="M4 10.5 12 4l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1z"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </header>

        <Section title="Jugadores" aside={`${s.players.length} en la ronda`}>
          <PlayerList
            players={s.players}
            feedback={s.sound}
            onChange={(players) => set({ players })}
          />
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
        </Section>

        <Section title="Temáticas">
          <button
            type="button"
            aria-expanded={themesOpen}
            aria-controls={themesId}
            onClick={() => setThemesOpen(!themesOpen)}
            className="flex h-14 items-center justify-between rounded-2xl bg-table px-4 text-lg font-medium transition-transform duration-150 active:scale-[0.98]"
          >
            {summary}
            <svg
              viewBox="0 0 24 24"
              aria-hidden
              className={`size-5 text-chalk transition-transform duration-300 ease-out-soft ${themesOpen ? "rotate-180" : ""}`}
            >
              <path
                d="m6 9 6 6 6-6"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
          {/* Grid rows animate the height; inert keeps the hidden chips out of the tab order. */}
          <div
            id={themesId}
            inert={!themesOpen}
            className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out-soft ${
              themesOpen
                ? "grid-rows-[1fr] opacity-100"
                : "-mt-3 grid-rows-[0fr] opacity-0"
            }`}
          >
            {/* The padding leaves room for the focus ring that overflow would cut. */}
            <div className="-m-1.5 overflow-hidden">
              <div className="flex flex-wrap gap-2 p-1.5">
                <button
                  type="button"
                  aria-pressed={all}
                  onClick={() =>
                    set({ themes: all ? [] : themes.map((t) => t.id) })
                  }
                  className={chip(all)}
                >
                  Todas
                </button>
                {themes.map((t) => (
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
            </div>
          </div>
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
                  className={`h-14 rounded-2xl px-4 text-lg font-bold transition-[transform,background-color] duration-150 active:scale-[0.98] ${
                    on ? "bg-paper text-night" : "bg-table"
                  }`}
                >
                  {h.title}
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
