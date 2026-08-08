# TypeDrill Agent Guide

## Product

TypeDrill is a local-first learning website for senior frontend
TypeScript interview preparation. The product specification is `specs.md`.
The first course content originates in `typedrill-plan.md` and
`typescript-revision-notes.md`.

## Commands

```bash
bun install
bun run dev
bun run typecheck
bun test
bun run build
```

`bun test` uses Bun's runner; `bun run test` runs `vitest run` (the configured
runner). To scope to one file or test, go through vitest:

```bash
bunx vitest run src/learning/scheduler.test.ts   # one file
bunx vitest run -t "schedules the next review"    # one test by name
```

Before handing off an implementation change, run:

```bash
bun run typecheck
bun test
bun run build
```

## Stack

- Bun
- React 19 and strict TypeScript
- Vite
- React Router
- SCSS, not Tailwind CSS
- IndexedDB through Dexie
- Zod for persisted-data validation
- Vitest

## Architecture

- `src/content/`: version-controlled lesson content.
- `src/features/`: user-facing screens and learning flows.
- `src/learning/`: deterministic evaluation, mastery, type checking, and review
  scheduling.
- `src/persistence/`: IndexedDB records and migrations.
- `src/workers/`: browser workers, including TypeScript compilation.
- `src/styles/`: SCSS tokens, mixins, and global/component styles.

Keep lesson content separate from the rendering engine. Do not hard-code new
course material inside page components.

## Lesson content engine

A lesson is a data object (`Lesson` in `src/learning/types.ts`), never a
component. Each lesson is a fixed seven-stage loop whose `steps` are a
discriminated union on `kind`: `choice` (pretest) → `reading` (mental model) →
`choice` (worked example) → `short-answer` (faded example) → `code`
(independent exercise) → `explanation` (explain-back) → `explanation`
(interview follow-up). The `stage` field must follow that order;
`registry.test.ts` enforces it.

- **Registry:** content is organized in technology tracks (`Track` in
  `src/learning/types.ts`). Each track lives in `src/content/<track>/index.ts`
  and exports a `Track` (id, title, lessons in curriculum order, drills).
  `src/content/index.ts` lists all tracks and exposes the flat aggregates
  `lessons`, `drills`, and `getLesson(id)` — the dashboard, `AppShell` nav,
  drill page, and the `/learn/:lessonId` route all read from it.
  Adding a lesson = create the file, add it to its track. Adding a technology
  = one folder exporting a `Track`, plus one entry in `tracks`. Lesson ids
  must stay globally unique across tracks (`src/content/registry.test.ts`
  enforces it); progress is keyed by lesson id, so tracks share one store.
- **Player:** `src/features/lesson-player/LessonPage.tsx` resolves the lesson
  from the route param and drives every step kind generically.
- **Progress:** persisted per lesson, keyed by `conceptId` = lesson id
  (`src/persistence/db.ts`). `makeInitialProgress(lessonId)`,
  `loadProgress(lessonId)`, `loadAllProgress()`, `loadAttempts(lessonId?)`.
  Zod-validate every record on read.

Evaluation is deterministic (`src/learning/evaluator.ts`), so authoring content
means writing to these matchers:

- `choice` → exact `correctAnswer` value match.
- `short-answer` → answer split on commas, each part normalized (trim,
  lowercase, strip backticks, collapse whitespace); passes if it equals any row
  in `acceptedAnswers`. Provide quote/spacing variants.
- `explanation` → each criterion passes if the normalized answer contains any of
  its `terms`. These are keyword checks, not semantic grading.
- `code` → the worker's diagnostics must be empty AND every `requiredPatterns`
  regex (case-insensitive) must match.

### Worker language modes on `code` steps

Compilation lives in `src/workers/checkCode.ts` (pure, unit-tested in
`checkCode.test.ts`); `typescript.worker.ts` is a thin message wrapper. A
`code` step picks its grader via the optional `language` field
(`ExerciseLanguage`, default `"typescript"`).

**`typescript` (default) — the `noLib` constraint.** Compiles with
**`noLib: true`** and only suppresses diagnostic 2318 (missing global types).
There is no DOM, no `Promise`/`console`, and no string or array methods. A
`code` exercise that calls `.length`, `Array.isArray`, `.toUpperCase`,
`console.log`, etc. will report errors and can never pass. Keep these `code`
steps to type-level and control-flow logic (annotations, narrowing via
`typeof`, `as const`, switch exhaustiveness with a `never` sink).

The one exception is `TYPESCRIPT_MODE_GLOBALS` in `checkCode.ts`, which
declares `Array<T>` and `ReadonlyArray<T>` carrying an index signature and
nothing else. Without them the compiler cannot type an array literal or an
`as const` tuple at all, so indexing one reported a `type '{}'` error instead
of the assignability failure the lesson teaches. Element types and tuple
indexing resolve; every method on them still errors.

**`react`** — compiles the exercise as `.tsx` with `jsx: react-jsx`, real
`es2020` + `dom` libs, and the installed `@types/react`, all bundled into the
worker as raw text (this is why the worker chunk is large). Hooks, JSX,
component props, and DOM event types all type-check for real; imports from
`"react"` resolve. Only `react` and `csstype` resolve — no other packages.

For either mode, verify each starter errors and each intended solution
type-checks clean against that mode's exact options before shipping.

## Product Rules

- Require an attempt before revealing substantial help.
- Prefer deterministic evaluation over AI calls.
- TypeScript compiler output is authoritative for static correctness.
- AI must never invent mastery evidence or silently change answer keys.
- Record whether an attempt was independent or hinted.
- Preserve local-first operation; the core learning flow must work without an
  API key or network connection.
- Keep AI requests limited to the current objective, answer, rubric, compact
  diagnostics, and misconception summary.

## Coding Rules

- Keep strict TypeScript enabled. Do not weaken `tsconfig.json` to hide errors.
- Do not introduce `any` or unsafe assertions without a documented reason.
- Use SCSS variables and mixins from `src/styles/`; do not add a utility CSS
  framework.
- Keep React components focused. Put evaluation and scheduling logic in
  `src/learning/`.
- Validate imported and persisted external data before use.
- Add tests for scheduler transitions, evaluators, persistence migrations, and
  mastery rules.
- Preserve accessibility: keyboard operation, visible focus, labels, live
  status messages, and reduced-motion support.

## Scope Discipline

Version 1 is a personal TypeScript coach. Do not add authentication, multiple
users, payments, social features, or a generic course-authoring platform unless
the user explicitly expands scope.

Generated directories such as `node_modules/` and `dist/` are not source files.
Do not edit them.
