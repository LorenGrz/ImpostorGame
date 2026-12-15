# 0005. Testing

## Status

Accepted

## Date

2026-12-15

## Context

Decided in the project-init interview for ImpostorGame.

## Decision

Vitest unit tests for round setup, deck, timer, storage and the word bank; component tests for the hold card and player reorder; manual mobile browser check. The rules that can break silently are pure and cheap to test.

## Alternatives considered

- Playwright e2e: more setup than this game needs now

## Consequences

<!-- Fill in: what gets easier or harder, and what to revisit. -->
