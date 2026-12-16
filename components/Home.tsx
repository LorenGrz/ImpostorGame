import type { CSSProperties } from "react";
import { BASE } from "@/lib/base";
import { Button } from "./ui";

type Props = { intro: boolean; onPlay: () => void; onRules: () => void };

export function Home({ intro, onPlay, onRules }: Props) {
  const land = intro ? "land " : "";
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-5 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))]">
      <div className="flex flex-1 flex-col items-center justify-center gap-6 text-center">
        {/* eslint-disable-next-line @next/next/no-img-element -- static export, no image optimizer */}
        <img
          src={`${BASE}/icon.svg`}
          alt=""
          width={176}
          height={176}
          className={`${land}size-44 rotate-[-8deg]`}
        />
        <h1
          style={{ "--i": 1 } as CSSProperties}
          className={`${land}text-7xl font-extrabold tracking-tight [font-stretch:75%]`}
        >
          Impostor
        </h1>
      </div>
      <div
        style={{ "--i": 2 } as CSSProperties}
        className={`${land}flex flex-col gap-3`}
      >
        <Button onClick={onPlay}>Jugar</Button>
        <Button variant="quiet" onClick={onRules}>
          Reglas
        </Button>
        <p className="pt-3 text-center text-sm text-chalk">by LorenGrz</p>
      </div>
    </main>
  );
}
