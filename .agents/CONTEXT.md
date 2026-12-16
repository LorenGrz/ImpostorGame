# ImpostorGame - Repository Context

<!-- Keep this file <= 60 lines: AGENTS.md tells every session to read it first, so keep it short. -->

## Purpose

Minimal mobile "El Impostor" party game played passing one phone. Live: https://lorengrz.github.io/ImpostorGame/

## Stack

Next.js 16 static export (basePath `/ImpostorGame`), React 19, Tailwind v4, Vitest 5 (Node 22), pnpm.

## Commands

See AGENTS.md for the full table (dev/test/lint/typecheck/format/format:check).

## Architecture

- `lib/round.ts` (`createRound`: impostors, cards per hint mode, starter, `secretCount`; `maxImpostors`), `lib/game.ts` (vote-out rules: `alive`, `winner`, `eliminate`, `pickStarter`, ADR 0011), `lib/deck.ts` (`draw` without repeats per theme), `lib/timer.ts`, `lib/players.ts` (`moveItem`, add/remove, `resolveNames`: unique shown names), `lib/storage.ts` (`parseSaved` validates localStorage `impostor:v1`), `lib/install.ts` (install prompt, iOS check, SW registration), `lib/sound.ts`, `lib/words/` (16 themes, Picante +18 among them, ADR 0012).
- `components/App.tsx`: screen union `home | rules | setup | pass | discuss | vote | out | end`; `Home` (Jugar, Reglas, "by LorenGrz"), `Rules`, `Setup` (+ `PlayerList` drag reorder, themes in a folding row), `Pass` + `HoldCard` (deck animation), `Discuss` (timer ring, "Votar", who is out), `Vote`, `Out`, `Reveal` (end screen with the winner).
- `public/sw.js` + `manifest.webmanifest`: installable and offline (ADR 0009).

## Conventions

See the stack conventions section in AGENTS.md for stack-specific rules.

## Known issues

- Offline needs one online visit first (the page hands the worker its loaded files).

## Repo facts

- Owner: LorenGrz
- Base branch: main (light flow, ADR 0008) — rules: "Workflow contract" in AGENTS.md
- Deploy: GitHub Pages via `.github/workflows/deploy.yml` on push to main

Last validated: 2026-12-15
