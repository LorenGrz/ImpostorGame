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
- Every phone that already played loads with every theme on, once, whatever it had picked (Loren: "no
  importa quién lo tenía antes"). Saves now carry `version: 2`; one without it predates this change and its
  theme list resets to all. After that the group's choices are kept as usual.
