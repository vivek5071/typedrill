# TypeDrill Sprint

Date: 2026-06-21  
Learner: Senior frontend developer preparing for interviews  
Goal: Build practical TypeScript proficiency as quickly as possible, with durable
recall rather than passive familiarity.

## Decision

Do not build a full learning website today.

Use today's time to run and improve the learning experience itself. We will keep
the curriculum, exercises, mistakes, and assessments as reusable local artifacts.
Once the learning loop works, those artifacts can become the content model for a
website without guessing what the website should teach.

## Why This Approach

Exercism gets several things right:

- Concepts are learned through small, bounded exercises.
- Progress is visible.
- Feedback follows an attempted solution.
- Mentoring helps reveal unknown gaps.

For today's goal, a generic exercise catalog is too broad. The sprint will focus
on the TypeScript type system, frontend use cases, and senior interview reasoning.

## Approaches Considered

### A. Use Exercism Alone

Fastest to begin and useful for coding repetition, but its TypeScript track is a
large general-practice catalog. It is not optimized for one-day senior frontend
interview preparation.

### B. Build the Learning Website First

Potentially valuable later, but today it would consume the hours needed for
learning. We would also design the product before learning which teaching
interactions actually work.

### C. TypeDrill Sprint — Selected

Use compact tutorials, worked examples, gradually harder exercises, retrieval
checks, frontend scenarios, and mock interviews. Save everything locally so the
successful system can later become a website.

## Honest Target

Starting from limited TypeScript knowledge, complete senior-level mastery is not
realistic in one day. Today's achievable target is:

- Strong command of the TypeScript concepts used in normal frontend work.
- Ability to model common UI and API states safely.
- Ability to explain core concepts and trade-offs in an interview.
- Clear identification of advanced topics requiring later review.

## Definition of Proficiency for Today

A concept is not complete merely because it looks familiar. The learner must:

1. Explain it in plain language without notes.
2. Predict the type or compiler error in unfamiliar code.
3. Write a small correct example.
4. Fix a realistic bug involving the concept.
5. Explain when not to use it.

Target score:

- At least 80% on the final mixed assessment.
- No critical mistakes involving `any`, unsafe assertions, nullish values,
  discriminated unions, or API boundaries.
- Explain at least 8 of 10 core interview concepts without hints.

## Lesson Loop

Every module follows the same sequence:

1. **Mental model** — a short explanation before testing.
2. **Worked examples** — two annotated examples, simple and realistic.
3. **Faded example** — part of the solution is removed for the learner to finish.
4. **Independent practice** — write or repair code without hints.
5. **Explain back** — teach the idea to TypeDrill in the learner's own words.
6. **Interview pressure** — answer a follow-up about trade-offs or edge cases.
7. **Delayed recall** — revisit the concept after one or two later modules.
8. **Permanent notes** — before moving to the next concept, update
   `typescript-revision-notes.md` with the mental model, worked examples,
   corrections, recall questions, and answer key.

If an answer is wrong, explain the missing model, give one contrasting example,
and retest with a different problem. Do not repeat the same question mechanically.

## Evidence-Based Refinements

The loop above is sound: worked-example fading, retrieval practice, spacing,
self-explanation, and productive failure are all well supported. These
refinements close the gaps between the plan and the strongest evidence. Status
reflects what the website implements today.

### 1. Deliver spaced reviews, do not just schedule them — implemented

The scheduler computes a `dueAt` for every finished concept, but durable recall
only comes from actually *retrieving* the concept on that date (Cepeda et al.,
spacing meta-analysis). The website now serves due concepts in a dedicated
review session (`/review`): for each due lesson it re-presents one prediction
and one production item, scores them independently with no hints, and reschedules
through the existing expanding-interval scheduler. Independent recall advances
the interval and can promote `usable` to `interview-ready`; a miss returns the
concept to a short interval. The dashboard surfaces the due count.

### 2. Reframe "one day" as a sprint plus scheduled review days — implemented (doc)

Durable retention is consolidated across sleep; a single day yields fast
familiarity, not durable recall. The honest target is one sprint day followed by
three to four short, scheduled review sessions on later days. The scheduler and
the `/review` flow are the vehicle; the curriculum below is day one, not the
whole story.

### 3. Confidence calibration — implemented

Each review item asks for a confidence rating *before* feedback. The progress
page reports how often "Confident" answers were actually correct and flags
confident misses. This attacks the illusion of competence (Dunlosky; Bjork,
"desirable difficulties") and answers the real question, "am I interview-ready,"
rather than "does this feel familiar."

### 4. Per-concept pretesting (guess-first) — implemented

A brief attempt *before* instruction improves retention of that instruction even
when the guess is wrong (Richland, Kornell, Kao; Carpenter). Every lesson now
opens with a `pretest` stage: one prediction question on the concept's central
idea, asked before any teaching, with no hints. Any answer advances, and a wrong
guess gets encouraging feedback that reveals the answer the lesson then explains.
Pretests are excluded from spaced-review retrieval, since by review time the
concept has been taught.

### 5. Interleaved "which tool applies?" sets — implemented

The curriculum is blocked by topic, so the learner always knows which tool to
use. Interleaving improves discrimination and transfer (Rohrer, Taylor) and
trains the senior skill of choosing the right technique. A standalone mixed
drill (`/drill`) shuffles scenarios across Blocks 0-2 and asks the learner to
identify the approach before applying it; the wrong options are plausible
neighbours. Both the item order and each item's options are shuffled per
session, so the answer is never in a fixed position. The results screen scores
the run and links the missed concepts back to their lessons. A future
enhancement can feed an independent drill pass into the scheduler with the
existing two-interval `isTransfer` bonus.

### 6. Adaptive scaffolding for prior knowledge — implemented

The learner is a senior frontend developer, not a true novice. Heavy worked
examples help novices but slow and disengage learners with relevant schema
(expertise reversal; Kalyuga, Sweller). The pretest doubles as the fluency
probe: when the learner answers it correctly, the lesson offers "Skip to the
exercise," which fades the instructional scaffolding (mental model, worked
example, faded example) and jumps to the generative work, keeping explain-back
and the interview follow-up. The gate self-regulates by concept difficulty:
for JavaScript-adjacent ideas (inference, narrowing) a senior aces the pretest
and is offered the skip; for genuinely novel type-system machinery (conditional
and mapped types, variance, `infer`) the pretest is missed, so the full loop is
kept. A wrong pretest never offers the skip, and the graded exercise catches a
lucky guess.

## One-Day Curriculum

### Block 0 — Orientation and baseline (20 minutes)

- TypeScript's relationship to JavaScript
- Compile-time types versus runtime values
- Type inference and annotations
- Baseline assessment used only to adjust depth

Deliverable: explain what TypeScript can and cannot protect at runtime.

### Block 1 — Everyday types and safe uncertainty (70 minutes)

- Primitive, array, tuple, and object types
- Function parameters and inferred return types
- `any`, `unknown`, `never`, `void`, `null`, and `undefined`
- Truthiness, optional chaining, and nullish coalescing

Deliverable: safely process an `unknown` value without assertions.

### Block 2 — Unions and narrowing (70 minutes)

- Union and literal types
- `typeof`, `instanceof`, `in`, and `Array.isArray`
- Custom type predicates
- Discriminated unions
- Exhaustive checks with `never`

Deliverable: model and render loading, success, empty, and error UI states.

### Recall break (15 minutes)

No notes. Reconstruct the main ideas from Blocks 1 and 2, then correct gaps.

### Block 3 — Object modeling and functions (65 minutes)

- Type aliases versus interfaces
- Structural typing and excess property checks
- Optional and readonly properties
- Function types, callbacks, overloads, and narrowing-friendly APIs

Deliverable: design types for a reusable frontend component API.

### Block 4 — Generics and type transformations (90 minutes)

- Generics as relationships between types
- Constraints and inference
- `keyof`, `typeof`, and indexed access
- Mapped and conditional types
- `Partial`, `Pick`, `Omit`, `Record`, `ReturnType`, and `Awaited`

Deliverable: implement typed helpers without using `any` or unnecessary casts.

### Recall break (15 minutes)

Mixed questions from earlier blocks, especially previous mistakes.

### Block 5 — Senior frontend TypeScript (80 minutes)

- React props, children, events, refs, hooks, reducers, and context
- Typing asynchronous request states
- DOM narrowing
- API response boundaries and runtime validation
- Why `as` does not validate data

Deliverable: type a small data-fetching component and reducer safely.

### Block 6 — Engineering judgment (45 minutes)

- Important `tsconfig` strictness options
- Type inference versus explicit public API annotations
- Avoiding clever types that hurt readability
- Declaration files and third-party library types
- Common migration and maintainability trade-offs

Deliverable: explain three TypeScript design decisions as a senior engineer.

### Final assessment and mock interview (75 minutes)

- Unseen code-prediction questions
- Bug repair
- One small modeling problem
- One React/API boundary problem
- Ten rapid interview questions
- Review of every wrong or uncertain answer

## TypeDrill Rules

- Teach vocabulary before evaluating it.
- Ask one question at a time.
- Do not reveal an answer before the learner attempts it, unless the prerequisite
  concept has not been taught.
- Prefer frontend examples over abstract puzzles.
- Distinguish JavaScript runtime behavior from TypeScript compile-time behavior.
- Track errors by concept, not just by question.
- Increase difficulty only after the learner succeeds without hints.
- Be direct when an answer is incomplete, but explain why.
- Do not advance to the next block until its revision notes have been written.

## Progress Tracking

Each concept receives one of four states:

- **New** — not taught yet.
- **Learning** — understood with examples or hints.
- **Usable** — solved an unfamiliar practical problem independently.
- **Interview-ready** — explained trade-offs and handled follow-up questions.

`todays-goal.md` records the current state, recurring mistakes, and exact next
lesson so another session can resume without losing context.

## Future Website

The website is phase two, not today's prerequisite. Its first useful version
should implement the proven loop:

- Concept tutorial
- Annotated examples
- Prediction questions
- In-browser coding exercise
- Automated tests and compiler feedback
- Explain-back prompt
- Proficiency gate
- Weak-topic review queue

The first course should remain narrowly focused on TypeScript for frontend
interviews. Generalizing to other technologies should happen only after this
course works end to end.

## Immediate Next Action

Start Block 0 with a short tutorial: what TypeScript is, what disappears at
runtime, and how inference differs from annotation. Then use two worked examples
before asking the first assessment question.
