# 0011. Voting and elimination happen in the app

## Status

Accepted

## Date

2026-12-16

## Context

The first version ended every round at once: after the debate, "Revelar" showed every impostor and the
word, and the vote happened outside the app. Loren asked for a vote in the app: if the group votes out a
civilian, the app says so and the game goes on; with two impostors the group has to catch both.

## Decision

- The group still votes out loud; in the app they tap the most voted player still in and confirm with a
  700 ms hold. "Empate, nadie sale" returns to the debate without anyone out; "Terminar y revelar" shows
  the end with no winner.
- One hold only: the one that votes someone out. If that vote decides the game, the app goes straight to
  the end with the winner; otherwise it shows the role at once ("Beto era civil" / "¡Beto era impostor!")
  with "Seguir debatiendo". (It used to ask for a second hold to see the role; Loren found it one step
  too many.) The word stays hidden until the end. A caught impostor shows how many are left ("Queda 1"), or
  "¿Habrá otro?" when the group picked "Al azar" (`Round.secretCount`).
- Classic end: civilians win when no impostor is left; impostors win when they match the civilians left.
- After a vote the debate starts over: same word, a fresh timer and a new random starter among those
  still in; the debate lists who is out with their role.
- The rules are pure functions in `lib/game.ts` (`Game = { round, out }`: `alive`, `winner`,
  `eliminate`, `pickStarter`); `App` only moves between screens.

## Alternatives considered

- Secret vote, passing the phone: slower, and the group already argues out loud.
- Impostors win on the first wrong vote: shorter, but one guess decides the game.

## Consequences

- With the maximum impostors (5 players, 2 impostors) one wrong vote leaves 2 against 2 and the
  impostors win; that is the classic rule, not a bug.
- The end screen keeps what the old reveal showed, plus the winner.
