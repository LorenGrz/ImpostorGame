# 0006. Deploy target

## Status

Accepted

## Date

2026-12-15

## Context

Decided in the project-init interview for ImpostorGame.

## Decision

GitHub Pages via Actions, Next.js static export with basePath /ImpostorGame, public repo. Free hosting; Pages on the free plan requires a public repo.

## Alternatives considered

- Vercel: not requested
- private repo: needs GitHub Pro

## Consequences

- No server: settings, players and used words live in each browser's localStorage, and every asset path goes through `basePath`.
- `cacheComponents` and `partialPrefetching` (create-next-app defaults) are off: Next 16 does not support them with `output: "export"`.
- The game renders client-only (`dynamic(..., { ssr: false })`), so the exported HTML is just the shell.
- The source is public; nothing secret may ever be committed.
- The `github-pages` environment limits which branches may deploy. GitHub created it allowing only
  `master`, so the first deploy from `main` was rejected; on 2026-12-15 `main` was added (policies now
  `main`, `master`). A deploy that fails only in the `deploy` job should check
  `gh api repos/LorenGrz/ImpostorGame/environments/github-pages/deployment-branch-policies` first.
