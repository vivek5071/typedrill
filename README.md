# TypeDrill

[![CI](https://github.com/vivek5071/typedrill/actions/workflows/ci.yml/badge.svg)](https://github.com/vivek5071/typedrill/actions/workflows/ci.yml)

A local-first TypeScript learning coach built around retrieval practice:
guess-first pretests, code exercises graded by the real TypeScript compiler
running in a web worker, explain-back prompts, and spaced review scheduling.
No backend, no API key, no network — everything runs and persists in the
browser.

![TypeDrill dashboard](docs/screenshot.png)

## Why

Passive tutorials don't survive contact with an interview. TypeDrill makes
every concept earn its place through the testing effect: predict before
reading, produce code the compiler must accept, explain the idea back in
your own words, then prove you still remember it days later. The dashboard
always shows exactly one next action.

## How it works

- **Lessons are data, not components.** Each lesson is a typed object
  (`src/learning/types.ts`) driven by one generic player
  (`src/features/lesson-player/`). Adding a lesson is adding one file to the
  registry in `src/content/typescript/` — the dashboard, nav, and routes
  pick it up automatically.
- **The compiler is the grader.** Code exercises compile in a web worker
  (`src/workers/typescript.worker.ts`) with strict options; diagnostics must
  be clean and required patterns must match. Evaluation is deterministic —
  no AI grading (`src/learning/evaluator.ts`).
- **Spaced repetition.** Finished lessons schedule themselves for recall on
  expanding intervals (10 minutes → 30 days). Independent success advances
  the interval, hinted or failed attempts step back
  (`src/learning/scheduler.ts`, `src/learning/review.ts`).
- **Local-first persistence.** Progress and attempt history live in
  IndexedDB via Dexie, Zod-validated on every read, with JSON export/import
  for moving between machines (`src/persistence/`).
- **Accessible by default.** Keyboard operation, visible focus, labeled
  controls, live status regions, and reduced-motion support.

## Stack

Bun · Vite · React 19 · strict TypeScript · React Router · SCSS · Dexie ·
Zod · Vitest

## Run locally

```bash
bun install
bun run dev
```

Open the local URL printed by Vite.

## Verify changes

```bash
bun run typecheck
bun test
bun run build
```

CI runs the same three checks on every push and pull request.

## Work with coding agents

Repository guidance for Claude Code and other agents lives in `CLAUDE.md`
and the shared `AGENTS.md` project guide, including the lesson content
engine's authoring rules and the web worker's `noLib` constraint. Local
personal instructions can go in `CLAUDE.local.md`; the file is ignored by
Git.

## Documentation

- `specs.md`: product and technical specification.
- `typedrill-plan.md`: original course and learning-loop plan.
- `typescript-revision-notes.md`: lesson material and learner corrections.
