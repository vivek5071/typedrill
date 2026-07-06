# TypeDrill

Status: Draft implementation specification  
Date: 2026-06-22  
Primary user: One senior frontend developer preparing for TypeScript interviews  
Runtime preference: Bun  

## 1. Product Summary

TypeDrill is a local-first learning website that turns the existing
TypeDrill Sprint into a repeatable training system.

The application teaches one concept at a time, requires an attempt before
revealing help, runs TypeScript checks locally, records misconceptions, and
schedules later retrieval. AI is optional and narrowly scoped to feedback that
cannot be handled reliably by deterministic rules.

The first release is a personal TypeScript coach. It is not a general learning
platform.

## 2. Problem

The current chat-based learning flow works, but it has three costs:

1. Every session needs enough conversational context to reconstruct the
   curriculum, current concept, prior mistakes, and next action.
2. Repeated activities such as question presentation, answer checking, progress
   tracking, and review scheduling consume model tokens despite being
   deterministic.
3. Progress and misconceptions are stored in Markdown prose, which is useful for
   humans but difficult for software to query and adapt.

The application should preserve the good parts of the current flow:

- short mental models;
- worked examples;
- predictions before execution;
- independent coding;
- explain-back;
- interview follow-ups;
- delayed recall;
- direct correction of misconceptions.

## 3. Goals

### 3.1 Learning goals

- Build durable TypeScript knowledge, not short-term answer familiarity.
- Train recognition, recall, code production, debugging, explanation, and
  transfer to unfamiliar frontend scenarios.
- Prevent unsafe habits involving `any`, assertions, nullish values, API
  boundaries, and impossible UI states.
- Reach at least 80% on a mixed final assessment.
- Explain at least 8 of 10 core interview concepts without hints.

### 3.2 Product goals

- Resume a learning session in one click without replaying conversation history.
- Keep lessons, exercises, answer keys, attempts, and scheduling local.
- Run predictable evaluation without AI.
- Send only compact, task-specific context when AI feedback is necessary.
- Make weak concepts and upcoming reviews visible.
- Preserve the existing curriculum and revision notes as source material.

### 3.3 Engineering goals

- Use strict TypeScript throughout the application.
- Use Bun for dependency management, scripts, and server-side execution.
- Use authored SCSS for design tokens, responsive layout, and component styles.
- Make the deterministic learning loop usable without an AI API key.
- Keep learner data exportable as human-readable JSON.
- Design content as data so lessons can be added without changing application
  code.

## 4. Non-Goals for Version 1

- Supporting subjects other than TypeScript.
- Supporting multiple learners or accounts.
- Public deployment, payments, social features, leaderboards, or classrooms.
- Automatically generating the entire curriculum with AI.
- Using AI as the authority for TypeScript compiler correctness.
- Building a full IDE or debugger.
- Supporting arbitrary untrusted package installation in exercises.
- Optimizing a spaced-repetition algorithm with machine learning.
- Gamification beyond visible progress and completion feedback.

## 5. Evidence-Informed Learning Principles

The product should treat these as design constraints, not decorative features.

### 5.1 Retrieval before review

Learners should attempt to retrieve or predict before seeing the answer.
Re-reading alone must never be the primary review activity.

Implementation:

- Start sessions with due recall questions.
- Hide answers until an attempt is submitted.
- Prefer short production questions over recognition-only questions.
- Ask both factual and applied questions.

### 5.2 Spacing with measurement

Reviews should recur after increasing delays, but the schedule must adapt to
actual performance. Recent classroom evidence supports retrieval strongly while
showing that spacing effects can vary by course, question form, and feedback.

Initial intervals:

```text
10 minutes -> 1 day -> 3 days -> 7 days -> 14 days -> 30 days
```

Rules:

- An incorrect answer returns the concept to a short interval.
- A correct answer with a hint does not advance the interval.
- A correct no-hint answer advances one interval.
- A correct transfer problem may advance one additional interval.
- The learner may manually mark an item for earlier review.

### 5.3 Interleave related concepts

Review sessions should mix concepts that are easy to confuse:

- `unknown` versus `any`;
- `void` versus `never`;
- `null` versus `undefined`;
- `??` versus `||`;
- array versus tuple;
- whole tuple type versus element union;
- inference versus annotation;
- compile-time type checks versus runtime validation.

New instruction may remain blocked by concept. Review should be mixed.

### 5.4 Attempt first, then scaffold

For concepts with enough prerequisite knowledge, require a brief attempt before
instruction or before a complete solution. This is a small productive-failure
step, not an invitation to struggle indefinitely.

Limits:

- A pre-attempt lasts at most two minutes.
- New terminology is not tested before it is taught.
- After one failed attempt, show the mental model and a worked example.
- The learner can always request a prerequisite explanation.

### 5.5 Fade worked examples

Guidance should decrease as competence increases:

```text
worked example
-> worked example with explanation prompts
-> faded example
-> independent exercise
-> transfer exercise
```

The application should skip redundant worked examples when the learner has
already demonstrated the skill independently.

### 5.6 Combine directive and reflective feedback

Feedback should contain:

1. a concrete correction;
2. the misconception category;
3. one question asking the learner to explain or revise;
4. a new retry that tests the same idea with different surface details.

Example:

```text
Correction: `toFixed()` returns a string, not a number.
Misconception: receiver type confused with method result.
Reflect: Why can a number method return a string?
Retry: What is the return type of a function that returns value.toFixed(2)?
```

### 5.7 Protect learner agency

AI must not complete the intellectual work by default.

- Require an attempt before hints.
- Reveal hints progressively.
- Never auto-insert a full solution into the editor.
- After viewing a full solution, require a fresh no-copy retry.
- Track whether an answer was independent, hinted, or revealed.

## 6. Core Learning Loop

Each concept follows this state machine:

```text
DIAGNOSTIC
    |
    v
MENTAL_MODEL
    |
    v
WORKED_EXAMPLE
    |
    v
FADED_EXAMPLE
    |
    v
INDEPENDENT_EXERCISE
    |
    +---- incorrect ----> FEEDBACK -> RETRY
    |                                  |
    |                                  +---- incorrect -> stronger hint
    |
    v
EXPLAIN_BACK
    |
    v
INTERVIEW_FOLLOW_UP
    |
    v
DELAYED_REVIEW_QUEUE
    |
    v
MASTERY_GATE
```

### 6.1 Step definitions

#### Diagnostic

- One short prediction or code-reading question.
- Used to choose whether to teach, refresh, or test directly.
- Does not mark mastery by itself.

#### Mental model

- Maximum 150 words.
- One memory hook.
- Explicitly separates compile-time and runtime behavior when relevant.

#### Worked example

- One minimal example and one frontend-oriented example.
- Important lines have annotations.
- The learner predicts output or diagnostics before execution.

#### Faded example

- One to three meaningful blanks.
- Blanks test the concept, not punctuation trivia.
- Deterministic grading when possible.

#### Independent exercise

- Requires writing, fixing, or modeling TypeScript.
- Uses an unfamiliar surface scenario.
- Runs both static checks and runtime tests when relevant.

#### Explain-back

- Free-text answer in the learner's own words.
- Evaluated against a small rubric.
- AI may help evaluate semantics, but the learner's answer and rubric are the
  only task context sent.

#### Interview follow-up

- Tests trade-offs, edge cases, or when not to use a feature.
- No code completion unless the question requires it.

#### Delayed review

- Uses a new question variant.
- Mixes related concepts after at least two concepts are available.

#### Mastery gate

A concept becomes `Usable` only after:

- one independent coding or bug-fix exercise passes without hints;
- one explain-back meets its rubric;
- one delayed recall succeeds.

A concept becomes `Interview-ready` only after:

- two no-hint successes on different calendar days;
- one transfer problem succeeds;
- one interview follow-up succeeds;
- no unresolved critical misconception remains.

## 7. Hint Ladder

Hints are sequential and recorded:

1. **Orientation:** names the relevant concept without showing the answer.
2. **Targeted hint:** points to the incorrect expression or branch.
3. **Strategy hint:** describes the operation or guard needed.
4. **Partial solution:** reveals only the smallest blocking fragment.
5. **Full explanation:** shows and explains a complete solution.

Rules:

- A level cannot be skipped automatically.
- The learner may explicitly request a stronger hint.
- Viewing levels 4 or 5 requires a fresh retry before progress can advance.
- Hint usage lowers the attempt's independence score but never punishes the
  learner with negative points.

## 8. Curriculum Scope

The first course follows the existing sequence:

1. TypeScript, JavaScript, inference, annotations, literal types, and widening.
2. Everyday types, `any`, `unknown`, `never`, `void`, `null`, and `undefined`.
3. Unions, narrowing, discriminated unions, and exhaustive checks.
4. Interfaces, aliases, structural typing, excess properties, and functions.
5. Generics, constraints, defaults, and inference.
6. `keyof`, `typeof`, indexed access, conditional types, and `infer`.
7. Mapped types, template literal types, and utility types.
8. Type guards, assertion functions, and safe error handling.
9. React props, events, refs, hooks, reducers, and context.
10. API boundaries, runtime validation, and request-state modeling.
11. `tsconfig`, strictness, modules, declarations, and senior trade-offs.
12. Mixed final assessment and mock interview.

Initial migration sources:

- `typedrill-plan.md`
- `typescript-revision-notes.md`
- `todays-goal.md`
- `play.ts`

## 9. Progress Model

### 9.1 Concept states

```ts
type MasteryLevel =
  | "new"
  | "learning"
  | "usable"
  | "interview-ready";
```

### 9.2 Attempt outcomes

```ts
type AttemptOutcome =
  | "correct"
  | "partially-correct"
  | "incorrect"
  | "skipped";

type AssistanceLevel =
  | "independent"
  | "orientation-hint"
  | "targeted-hint"
  | "strategy-hint"
  | "partial-solution"
  | "full-solution";
```

### 9.3 Misconception tracking

Each incorrect or uncertain answer may attach one or more stable tags:

```ts
type MisconceptionId =
  | "input-output-type-confusion"
  | "receiver-result-confusion"
  | "variable-expression-type-confusion"
  | "truthiness-missingness-confusion"
  | "compile-runtime-confusion"
  | "array-tuple-confusion"
  | "tuple-element-union-confusion"
  | "optional-nullable-confusion"
  | "unknown-runtime-guard-confusion"
  | "literal-widening-confusion"
  | "discriminant-shape-confusion"
  | "assertion-validation-confusion";
```

The list must be extensible through content data.

## 10. Functional Requirements

### FR-1: Dashboard

The dashboard must show:

- current course and block;
- next recommended action;
- reviews due today;
- mastery count by level;
- weak concepts;
- recent misconceptions;
- final-assessment readiness;
- a `Resume` button.

### FR-2: Session builder

The application must build a session from:

1. overdue critical reviews;
2. due reviews;
3. the current new concept;
4. one interleaved earlier concept;
5. an optional interview question.

Default session length: 15 to 25 minutes.

The learner may choose:

- quick review, approximately 5 minutes;
- standard session, approximately 20 minutes;
- deep practice, approximately 40 minutes.

### FR-3: Lesson player

The lesson player must:

- present one action at a time;
- preserve answers while navigating within the session;
- prevent accidental solution reveal;
- show current step and session progress;
- allow `I don't know` as an honest answer;
- allow marking an explanation as unclear;
- save after every submitted attempt.

### FR-4: TypeScript code exercise

The exercise environment must provide:

- editable TypeScript;
- a `Check types` action;
- a `Run tests` action;
- compiler diagnostics linked to line and column;
- test results with expected versus actual output;
- reset to starter code;
- diff against starter code;
- keyboard-friendly operation.

Static correctness must come from the TypeScript compiler, not AI.

### FR-5: Question types

Version 1 must support:

```ts
type ActivityKind =
  | "prediction"
  | "multiple-choice"
  | "short-answer"
  | "explain-back"
  | "code-completion"
  | "code-repair"
  | "type-modeling"
  | "interview";
```

Multiple choice is allowed for efficient checks but cannot be the only evidence
used for mastery.

### FR-6: Feedback and retry

After an incorrect answer, the application must:

- show what part is correct;
- identify the smallest missing idea;
- attach or confirm a misconception tag;
- offer the next hint level;
- generate or select a different retry;
- avoid repeating the identical prompt unless syntax alone was the issue.

### FR-7: Review scheduler

The scheduler must:

- calculate `dueAt` for each concept;
- prioritize critical misconceptions;
- avoid more than three repetitions of the same concept in one session;
- interleave related concepts;
- cap overdue reviews so a long absence does not create an impossible queue;
- record the scheduling reason for debugging.

### FR-8: Explain-back scoring

Each explain-back activity contains a rubric:

```ts
type RubricCriterion = {
  id: string;
  description: string;
  required: boolean;
  misconceptionIfMissing?: string;
};
```

Evaluation order:

1. deterministic keyword or structure checks, when reliable;
2. optional AI semantic evaluation;
3. learner self-check against the model answer if AI is disabled.

AI scoring must return criterion-level results, not only a number.

### FR-9: Interview mode

Interview mode must:

- ask one question at a time;
- support a configurable response timer;
- hide hints until the learner submits or stops;
- grade correctness, precision, trade-off awareness, and confidence;
- save a concise improvement note;
- replay weak interview questions in later sessions.

### FR-10: Final assessment

The final assessment must include:

- code prediction;
- type-error identification;
- bug repair;
- safe UI-state modeling;
- API-boundary handling from `unknown`;
- React or frontend typing;
- rapid interview questions.

Pass requirements:

- score at least 80%;
- no critical failure involving `any`, unsafe assertions, nullish values,
  discriminated unions, or API validation;
- explain at least 8 of 10 selected concepts without hints.

### FR-11: Import and export

The application must:

- export all learner state as versioned JSON;
- import a prior export after schema validation;
- preserve the raw export before migrations;
- provide a readable Markdown progress summary;
- never require cloud storage.

### FR-12: AI assistance

AI must be optional.

Allowed tasks:

- evaluate free-text explanations against a supplied rubric;
- create a surface-level variant from a vetted exercise template;
- explain an unusual compiler diagnostic;
- choose a targeted hint from approved lesson material;
- compress the learner state into a handoff summary.

Disallowed tasks:

- decide whether code compiles;
- execute learner code;
- invent mastery evidence;
- silently change answer keys;
- reveal complete solutions before the hint gate;
- receive the full learning history when a compact summary is sufficient.

The AI boundary must be provider-neutral. The optional local proxy should
support adapters without changing lesson, evaluation, persistence, or mastery
code. Anthropic Claude is a supported provider target alongside any other
configured model provider. Claude Code remains a development tool for the
repository and does not become a runtime dependency of the learner application.

## 11. Token Budget Requirements

The website exists partly to reduce repeated context, so token usage is a
first-class metric.

### 11.1 Deterministic-first policy

Do not call AI for:

- multiple-choice grading;
- expected literal answers;
- compiler diagnostics already returned by TypeScript;
- test execution;
- review scheduling;
- progress calculations;
- exact code snapshots with known tests;
- navigation or session assembly.

### 11.2 AI request envelope

Each request should contain only:

```ts
type TutorRequest = {
  task: "score-explanation" | "diagnose" | "hint" | "variant";
  conceptId: string;
  objective: string;
  prompt: string;
  learnerAnswer: string;
  rubric?: RubricCriterion[];
  compilerDiagnostics?: CompactDiagnostic[];
  misconceptionSummary: string[];
  maximumResponseWords: number;
};
```

Do not send:

- unrelated lessons;
- full revision notes;
- complete attempt history;
- answer keys for unrelated activities;
- personal filesystem paths.

### 11.3 Response limits

- Hint: at most 80 words.
- Explanation evaluation: at most 150 words.
- Diagnostic explanation: at most 180 words.
- Session handoff: at most 250 words.

### 11.4 Usage reporting

The dashboard must show:

- AI calls this session;
- approximate input and output tokens;
- deterministic evaluations;
- estimated percentage of tasks handled locally.

Target: at least 85% of routine learning interactions handled without AI.

## 12. Content Model

Content should live in version-controlled TypeScript or JSON files.

```ts
type Concept = {
  id: string;
  title: string;
  blockId: string;
  prerequisites: string[];
  relatedConcepts: string[];
  critical: boolean;
  mentalModel: LessonText;
  memoryHook?: string;
  workedExamples: WorkedExample[];
  activities: Activity[];
  interviewQuestions: InterviewQuestion[];
  misconceptionIds: string[];
  sourceLinks: string[];
};

type Activity = {
  id: string;
  conceptId: string;
  kind: ActivityKind;
  stage:
    | "diagnostic"
    | "worked"
    | "faded"
    | "independent"
    | "transfer"
    | "recall";
  prompt: string;
  starterCode?: string;
  expectedAnswer?: ExpectedAnswer;
  tests?: ExerciseTest[];
  rubric?: RubricCriterion[];
  hints: Hint[];
  misconceptionRules: MisconceptionRule[];
  difficulty: 1 | 2 | 3 | 4 | 5;
  estimatedMinutes: number;
};
```

Answer keys must not be bundled into the learner-visible client state before
submission when practical.

## 13. Learner Data Model

```ts
type LearnerProfile = {
  schemaVersion: number;
  createdAt: string;
  updatedAt: string;
  currentCourseId: string;
  currentConceptId: string | null;
  preferences: LearnerPreferences;
};

type ConceptProgress = {
  conceptId: string;
  masteryLevel: MasteryLevel;
  masteryScore: number;
  dueAt: string | null;
  intervalIndex: number;
  independentSuccesses: number;
  delayedSuccesses: number;
  transferSuccesses: number;
  interviewSuccesses: number;
  unresolvedMisconceptions: string[];
  lastAttemptAt: string | null;
};

type Attempt = {
  id: string;
  sessionId: string;
  activityId: string;
  conceptId: string;
  startedAt: string;
  submittedAt: string;
  answerText?: string;
  code?: string;
  outcome: AttemptOutcome;
  assistanceLevel: AssistanceLevel;
  confidenceBefore: 1 | 2 | 3 | 4 | 5 | null;
  confidenceAfter: 1 | 2 | 3 | 4 | 5 | null;
  compilerDiagnostics: CompactDiagnostic[];
  testResults: TestResult[];
  misconceptionIds: string[];
  evaluator: "deterministic" | "ai" | "self";
};
```

## 14. Scheduling Algorithm

Version 1 uses a transparent rule-based scheduler.

```ts
const intervalsInMinutes = [
  10,
  24 * 60,
  3 * 24 * 60,
  7 * 24 * 60,
  14 * 24 * 60,
  30 * 24 * 60,
];
```

Pseudo-code:

```text
if incorrect:
  intervalIndex = 0
  dueAt = now + 10 minutes

if correct with partial or full solution:
  intervalIndex = max(0, intervalIndex - 1)
  dueAt = now + current interval

if correct with an ordinary hint:
  intervalIndex unchanged
  dueAt = now + current interval

if correct independently:
  intervalIndex += 1
  dueAt = now + next interval

if independent transfer success:
  intervalIndex += 2, capped at final interval

if critical misconception unresolved:
  dueAt cannot exceed 3 days
```

The scheduler should be isolated behind an interface so it can later be replaced
without changing content or learner records.

## 15. Proposed Technical Architecture

### 15.1 Stack

- Bun for package management and scripts.
- React and TypeScript for the interface.
- Vite for the development and production build.
- React Router for navigation.
- SCSS for styling, with shared tokens, mixins, and component-level partials.
- IndexedDB for local learner state.
- A small schema-validation library for imports and persisted data.
- TypeScript compiler APIs in a Web Worker for static checking.
- Vitest for application and content tests.
- Playwright for critical browser flows.
- Repository guidance compatible with Claude Code and other coding agents.

Version 1 should avoid a database server.

### 15.2 Runtime shape

```text
Browser
├── React interface
├── lesson/session engine
├── review scheduler
├── IndexedDB learner store
├── TypeScript worker
└── optional AI client
        |
        v
local Bun API proxy
└── model provider
```

The optional Bun proxy keeps API credentials out of browser storage and enforces
the compact request envelope.

### 15.3 Coding-agent compatibility

The repository must support both Claude Code and other coding agents without
duplicating or contradicting project instructions:

- `AGENTS.md` contains shared commands, architecture, and engineering rules.
- `CLAUDE.md` imports `AGENTS.md` and adds only Claude-specific guidance.
- `.claude/settings.json` grants routine verification commands while keeping
  dependency installation, Git publication, and destructive operations behind
  normal approval.
- `CLAUDE.local.md` and `.claude/settings.local.json` remain untracked for
  machine-specific preferences.
- All required workflows use ordinary Bun scripts and filesystem conventions,
  not features available only inside one coding agent.

### 15.4 Suggested project structure

```text
src/
├── app/
│   ├── router.tsx
│   └── providers.tsx
├── components/
├── styles/
│   ├── _tokens.scss
│   ├── _mixins.scss
│   └── globals.scss
├── content/
│   └── typescript/
│       ├── course.ts
│       ├── block-00.ts
│       ├── block-01.ts
│       └── block-02.ts
├── features/
│   ├── dashboard/
│   ├── lesson-player/
│   ├── code-exercise/
│   ├── review-queue/
│   ├── interview-mode/
│   └── settings/
├── learning/
│   ├── evaluator.ts
│   ├── mastery.ts
│   ├── scheduler.ts
│   └── session-builder.ts
├── persistence/
│   ├── db.ts
│   ├── export.ts
│   └── migrations.ts
├── workers/
│   └── typescript.worker.ts
└── types/
server/
└── ai-proxy.ts
tests/
├── content/
├── learning/
└── e2e/
```

## 16. Screens and Routes

```text
/                    dashboard
/session             current generated session
/learn/:conceptId    concept lesson player
/review              due review queue
/interview           interview mode
/progress            mastery and misconception history
/settings            AI, export, import, and accessibility
```

### 16.1 Dashboard hierarchy

1. Resume current work.
2. Reviews due.
3. Current block progress.
4. Weak concepts.
5. Final assessment readiness.
6. Token usage.

### 16.2 Lesson layout

```text
┌──────────────────────────────────────────────────────────┐
│ Block 2 · Discriminated unions       Step 4 of 8          │
├──────────────────────────────┬───────────────────────────┤
│ Prompt / explanation         │ Code editor or answer     │
│                              │                           │
│ One task at a time           │ Check types  Run tests    │
│                              │                           │
├──────────────────────────────┴───────────────────────────┤
│ Hint 1 · I don't know · Submit                            │
└──────────────────────────────────────────────────────────┘
```

Desktop may use two columns. Mobile should use one column with the prompt above
the editor.

## 17. Evaluation Rules

### 17.1 Deterministic evaluation

Use deterministic evaluation whenever the expected result can be represented as:

- exact normalized text;
- one of a finite set of answers;
- TypeScript diagnostics;
- type-level assertions;
- runtime test output;
- AST constraints;
- forbidden syntax such as `any` or `as`.

### 17.2 Code safety checks

Exercises may declare constraints:

```ts
type CodeConstraint =
  | { kind: "forbid-token"; token: "any" | "as" }
  | { kind: "require-call"; name: string }
  | { kind: "require-construct"; name: string }
  | { kind: "max-lines"; value: number };
```

AST-based checks are preferred over substring checks where false positives are
likely.

### 17.3 AI evaluation

AI evaluation must return structured JSON:

```ts
type ExplanationEvaluation = {
  passed: boolean;
  criteria: {
    id: string;
    met: boolean;
    evidence: string;
  }[];
  misconceptionIds: string[];
  feedback: string;
  retryPrompt?: string;
};
```

Responses that fail schema validation are discarded and must not change mastery.

## 18. Privacy and Security

- Learner state stays local by default.
- API keys stay in environment variables used by the local Bun proxy.
- AI requests exclude filesystem paths and unrelated history.
- Imports are schema validated before use.
- Code exercises run in a constrained browser worker in Version 1.
- Runtime exercises must have timeouts.
- The application must terminate runaway workers.
- No arbitrary network access is available to learner code.
- Exported data must not contain API credentials.

## 19. Accessibility

- Full keyboard navigation.
- Visible focus states.
- Labels for every input and editor action.
- Status messages announced through an ARIA live region.
- Error feedback must not depend on color alone.
- Respect reduced-motion preferences.
- Support browser zoom to 200%.
- Provide a high-contrast theme.
- Timers are optional and extendable.

## 20. Observability

Local-only diagnostics should include:

- content ID and version;
- scheduler decisions;
- evaluator selected;
- compiler worker duration;
- AI request size and response size;
- failed schema validations;
- persistence migration results.

The learner can export a debug bundle that excludes API credentials.

## 21. Acceptance Criteria

### 21.1 MVP acceptance

The MVP is complete when:

1. The learner can open the application and resume Block 2.
2. Blocks 0, 1, and the current portion of Block 2 are represented as structured
   content.
3. A lesson can move through mental model, worked example, faded example,
   independent exercise, explain-back, and interview follow-up.
4. TypeScript code can be type-checked locally with line-level diagnostics.
5. At least one exercise can run deterministic tests.
6. Attempts and hint usage persist across page refreshes.
7. An incorrect answer creates a misconception and schedules a retry.
8. A due review appears on the dashboard and can be completed.
9. Progress can be exported and imported.
10. The core learning path works with AI disabled.
11. If AI is enabled, its request contains only the defined compact envelope.
12. Automated tests cover mastery transitions and scheduling rules.

### 21.2 First vertical slice

The first implemented concept should be discriminated UI states:

```ts
type UIState =
  | { status: "loading" }
  | { status: "success"; data: string }
  | { status: "error"; message: string };
```

The vertical slice must teach and assess:

- literal unions;
- the discriminant property;
- shape narrowing;
- unreachable properties;
- exhaustive checking with `never`.

It should resume exactly after the learner's current successful understanding:

> `state.message` is safe in the final branch because loading and success have
> already been eliminated.

## 22. Testing Strategy

### Unit tests

- scheduler interval transitions;
- mastery-level transitions;
- misconception creation and resolution;
- session priority ordering;
- token-envelope construction;
- import migrations;
- deterministic answer normalization.

### Content tests

- unique IDs;
- valid prerequisite references;
- every independent activity has an evaluator;
- every activity has at least one hint;
- every concept has a delayed-review activity;
- every critical concept has a transfer exercise;
- answer keys are absent from learner-visible payloads.

### Integration tests

- submit an incorrect answer, receive feedback, and retry;
- type-check code and map diagnostics to editor lines;
- complete a no-hint exercise and update scheduling;
- refresh and restore the current session;
- export and re-import progress.

### End-to-end tests

- new learner completes the first concept;
- returning learner resumes Block 2;
- AI-disabled flow reaches mastery;
- optional AI explanation scoring fails safely when the model response is
  malformed;
- runaway learner code is terminated.

## 23. Delivery Plan

### Milestone 1: Foundation

- Create the Bun, Vite, React, and strict TypeScript project.
- Add routing and the local persistence layer.
- Define content and learner schemas.
- Add unit-test infrastructure.

### Milestone 2: Vertical slice

- Implement dashboard and lesson player.
- Add discriminated-union content.
- Add deterministic short-answer evaluation.
- Add TypeScript worker diagnostics.
- Persist attempts and concept progress.

### Milestone 3: Review engine

- Implement the scheduler and session builder.
- Add hint tracking and misconception tagging.
- Add mixed delayed review.
- Add mastery gates.

### Milestone 4: Existing content migration

- Convert Blocks 0 and 1 from the revision notebook.
- Add Block 2 through exhaustive checks.
- Add content validation tests.

### Milestone 5: Optional AI

- Add the local Bun proxy.
- Add rubric-based explain-back scoring.
- Enforce token envelopes and response schemas.
- Add usage reporting and deterministic fallback.

### Milestone 6: Assessment

- Add interview mode.
- Add the mixed final assessment.
- Add readiness reporting and Markdown progress export.

## 24. Open Decisions

These decisions can be made during implementation without blocking the first
vertical slice:

- Code editor: begin with a lightweight editor or adopt Monaco immediately.
- Persistence library: direct IndexedDB wrapper versus a small helper library.
- Schema validator selection.
- AI provider and model.
- Whether runtime tests execute entirely in a browser worker or through a
  constrained local Bun process in a later release.

Default choices should favor a small dependency surface and local operation.

Styling is not an open decision: Version 1 uses SCSS rather than a utility CSS
framework.

## 25. Research Sources

Core design choices are informed by the following research. Findings from
preprints or small studies are treated as promising, not settled.

- [AI tutoring outperforms in-class active learning: a randomized controlled
  trial](https://doi.org/10.1038/s41598-025-97652-6), Scientific Reports, 2025.
  Supports structured, self-paced tutoring with sequential scaffolding,
  targeted feedback, and expert-provided solutions.
- [Single-paper meta-analyses of spaced retrieval practice in nine introductory
  STEM courses](https://doi.org/10.1186/s40594-024-00468-5), International
  Journal of STEM Education, 2024. Supports retrieval while warning that
  spacing benefits vary across authentic course contexts.
- [Interleaving Retrieval Practice Promotes Science
  Learning](https://doi.org/10.1177/09567976211057507), Psychological Science,
  2022. Supports mixing related concepts during retrieval practice.
- [Investigating Productive Failure for Introductory Python
  Programming](https://doi.org/10.1145/3641554.3701911), SIGCSE, 2025. A small
  study suggesting delayed retention benefits from attempting before direct
  instruction.
- [Directive, Metacognitive or a Blend of
  Both?](https://arxiv.org/abs/2510.19685), 2025 preprint. Supports testing a
  blend of actionable and reflective feedback.
- [Teaching with AI in Programming
  Education](https://doi.org/10.26803/ijlter.25.1.1), systematic review,
  2026 publication. Reports benefits alongside frequent overreliance and
  superficial-learning concerns.
- [Can metacognition predict success in programming problem
  solving?](https://doi.org/10.1145/3699538.3699593), Koli Calling, 2024.
  Supports explicitly tracking confidence, reflection, and strategy.
- [LLM-generated retrieval practice in data science
  courses](https://arxiv.org/abs/2507.05629), 2025 preprint. Suggests question
  generation can help, while requiring human verification.

## 26. Definition of Done

The product is not done when it can display lessons. It is done when it can:

- teach a concept;
- require independent retrieval and code production;
- diagnose a misconception;
- provide bounded help;
- verify TypeScript locally;
- schedule a different delayed retry;
- restore progress without conversational reconstruction;
- demonstrate mastery through no-hint performance;
- use AI only when it adds value beyond deterministic software.
