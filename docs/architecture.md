# Architecture - ImpostorGame

## Overview

A single static page. `app/page.tsx` renders `components/AppLoader.tsx`, which loads
`components/App.tsx` client-only. `App` holds the saved data (settings + used words) and the current
screen, a discriminated union: `home` (Jugar, Reglas → `rules`) → `setup` → `pass` (one per player) → `discuss` → `vote` → `out` →
`discuss` again until `lib/game.ts` `winner` decides → `end` → `pass` again ("Otra ronda") or `setup`. All logic runs in the browser; there is no backend.

## Modules / boundaries

- `lib/words/`: the word bank, one file per theme (`Theme { id, name, entries }`, `Entry { word, hint, similar }`), `index.ts` lists them. Picante +18 is one more theme (ADR 0012).
- `lib/deck.ts`: `draw` picks an unused word from the chosen themes; when they run out, only those themes start over.
- `lib/round.ts`: `createRound` picks distinct impostors and a starter (any player) and builds each player's card for the hint mode (`none`, `related`, `category`, `similar`, where the impostor gets a decoy word card). `maxImpostors(n) = ceil(n/2) - 1`, min 1. RNG injected.
- `lib/timer.ts`: countdown as data (`endsAt` while running, `left` while paused), pause/resume/+30 s.
- `lib/players.ts`: `moveItem`, `addPlayer`, `removePlayer`, and `resolveNames`, the only place that decides the names shown (blank → lowest free "Jugador N", a repeated typed name gets " 2"): the list, the cards and the reveal all use it, so two players never show the same name.
- `lib/storage.ts`: localStorage, validated on read by `parseSaved`.
- `lib/install.ts`: `beforeinstallprompt` store, iOS check, service worker registration.
- `lib/sound.ts`: WebAudio cues and vibration.
- `components/`: `Home`, `Rules`, `Setup` (+ `PlayerList`, `InstallButton`; themes fold into one row that opens), `Pass` (+ `HoldCard`), `Discuss`, `Vote` (+ `HoldButton`), `Out`, `Reveal` (the end), `ui.tsx` (button pair, section, stepper).

`lib/` must not import React.

## Data model

localStorage key `impostor:v1`: `{ settings: Settings, used: string[], version: 2 }`. `Settings` = players
(`{ id, name }[]`, 3-20), impostors (number or `"random"`), theme ids (empty while choosing; "Jugar" needs one, and an empty list loads as all), hint mode, minutes (0 = no
timer), sound. `used` holds `themeId:word` keys of words already played. A save without `version: 2` predates Picante joining "Todas" and loads
with every theme on, once (ADR 0012).

## Key flows

- **Changing views**: every change of `screen.name` goes through `App`'s `setScreen`, which wraps it in `document.startViewTransition` (`flushSync` inside, then scroll to top). Forward slides in from the right; going back to `home`, or to `setup` from a game screen, slides in from the left (`html[data-nav]`, `view-in`/`view-out` in `globals.css`). Updates within one view (the next player in `Pass`) skip it. Without the API, or with reduced motion, the view swaps at once.
- **Pass the phone**: `Pass` stays mounted across players; every card still to deal peeks as a deck under the current one (thinner edges when more are left), the used card flies off face down (a decorative copy keyed per player, never the secret) and the next one rises from the deck. Pure CSS (`deck-card`, `fly-out`, `deal-in`, `name-in` in `globals.css`).
- **Reveal a card**: `HoldCard` shows the face only while a pointer (or Space/Enter) holds it; the
  first press marks the player as seen, which enables "Listo, pasale a …".
- **Reorder players**: `PlayerList` drags a row from its handle with pointer events (fixed 60 px
  slots, the others slide), or moves it with the arrow keys; the result goes through `moveItem`.
- **Vote someone out** (ADR 0011): `Vote` lists who is still in; the group taps the most voted and
  confirms with `HoldButton` (700 ms), or calls a tie. A vote that decides the game goes straight to `Reveal`; otherwise `Out` shows the role at once; the next
  `Discuss` mounts fresh after `Vote`/`Out`, so its timer starts over and runs right away (tap the ring to pause). `Reveal` is the end screen, with the winner.

## External services

None (fonts are self-hosted by `next/font`).

## Env vars

None.

## Deploy

`.github/workflows/deploy.yml` builds the static export (`out/`) on every push to `main` and deploys
it to GitHub Pages (repo setting: Pages source = GitHub Actions). URL:
https://lorengrz.github.io/ImpostorGame/. `public/sw.js` makes it installable and offline (ADR 0009).
