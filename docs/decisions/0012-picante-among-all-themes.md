# 0012. Picante is one more theme, and explicit

## Status

Accepted. Supersedes 0010.

## Date

2026-12-16

## Context

ADR 0010 made "Picante +18" opt-in (off by default, outside "Todas") with a "pícaro de previa" tone.
After playing it Loren found it too mild ("salió Picardía, eso no tiene nada zarpado") and asked for it to
be really spicy and to sit among the other themes.

## Decision

- Picante is a regular theme: inside "Todas" and on in the default settings. The `adult` flag, the
  separate row in the setup and `parseSaved`'s default-ids argument are gone.
- Tone: sexual and direct, without describing scenes (Orgasmo, Consolador, Sesenta y nueve, Mañanero,
  Trío, Lubricante…), still everyday words a group knows.

## Alternatives considered

- Keep it opt-in with the new words: safer for a family table, but Loren wants it mixed with the rest.

## Consequences

- A group that does not want it turns it off once; the choice is saved like any other theme.
- Saved settings remember which themes existed (`known`). A new theme joins once when the group had every
  known theme on; turned off afterwards, it stays off. Settings saved before `known` existed count as having
  every theme but Picante, so last night's phone gets Picante on its next load while a hand-picked list is
  kept.
