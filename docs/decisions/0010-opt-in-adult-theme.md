# 0010. Adult themes are opt-in

## Status

Superseded by 0012

## Date

2026-12-15

## Context

Loren asked for a "Picante +18" theme: cheeky party words (Chape, Telo, Tinder, Despedida de soltero…),
suggestive but never graphic. The same phone is also used at family gatherings, where a spicy word
showing up by surprise would be a problem.

## Decision

- `Theme` has an optional `adult` flag; `lib/words/picante.ts` is the only adult theme.
- Adult themes are off in the default settings (`parseSaved(raw, themeIds, defaultIds)` defaults to the
  non-adult ids) and outside "Todas": the switch only turns the regular themes on or off and leaves an
  adult theme as the group set it.
- In the setup they sit apart, under a line, with "Solo si todos son mayores. No entra en Todas."
- Tone: "pícaro de previa", nothing explicit.

## Alternatives considered

- A regular theme inside "Todas": simpler, but one tap on "Todas" would mix it into a family game.
- A separate "+18 mode" switch: one more setting for a single theme.

## Consequences

- A group that wants it taps it once; the choice is saved like any other setting.
- A future adult theme only needs `adult: true`; `words.test.ts` lists which themes are adult.
