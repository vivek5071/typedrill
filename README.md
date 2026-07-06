# TypeDrill

A local-first TypeScript learning coach built around retrieval practice:
guess-first pretests, independent code exercises checked by the real
TypeScript compiler in a web worker, explain-back prompts, and spaced review
scheduling. No backend, no API key — everything runs and persists in the
browser.

![TypeDrill dashboard](docs/screenshot.png)

## How it works

- **Lessons are data, not components.** Each lesson is a typed object
  (`src/learning/types.ts`) driven by one generic player
  (`src/features/lesson-player/`). Adding a lesson is adding a file to the
  registry in `src/content/typescript/`.
- **The compiler is the grader.** Code exercises compile in a web worker
  (`src/workers/typescript.worker.ts`) with strict options; diagnostics must
  be clean and required patterns must match. Deterministic evaluation, no AI
  grading (`src/learning/evaluator.ts`).
- **Spaced repetition.** Finished lessons schedule themselves for recall on
  expanding intervals; independent success advances, hinted or failed
  attempts step back (`src/learning/scheduler.ts`, `src/learning/review.ts`).
- **Local-first persistence.** Progress and attempt history live in
  IndexedDB via Dexie, Zod-validated on read, with JSON export/import
  (`src/persistence/`).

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

## Work with Claude Code

Claude Code is supported through the repository-level `CLAUDE.md`, which imports
the shared `AGENTS.md` project guide. Local personal instructions can go in
`CLAUDE.local.md`; the file is ignored by Git.

## Documentation

- `specs.md`: product and technical specification.
- `typedrill-plan.md`: original course and learning-loop plan.
- `typescript-revision-notes.md`: lesson material and learner corrections.
