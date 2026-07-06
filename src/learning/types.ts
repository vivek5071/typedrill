export type MasteryLevel =
  | "new"
  | "learning"
  | "usable"
  | "interview-ready";

export type AssistanceLevel =
  | "independent"
  | "orientation-hint"
  | "targeted-hint"
  | "strategy-hint"
  | "partial-solution"
  | "full-solution";

export type AttemptOutcome =
  | "correct"
  | "partially-correct"
  | "incorrect"
  | "skipped";

// Learner's predicted confidence, captured before feedback for calibration.
export type Confidence = "low" | "medium" | "high";

export type LessonStage =
  | "pretest"
  | "mental-model"
  | "worked-example"
  | "faded-example"
  | "independent-exercise"
  | "explain-back"
  | "interview-follow-up";

type BaseStep = {
  id: string;
  stage: LessonStage;
  eyebrow: string;
  title: string;
  instruction: string;
  hints: string[];
};

export type ReadingStep = BaseStep & {
  kind: "reading";
  body: string[];
  code?: string;
  memoryHook?: string;
};

export type ChoiceStep = BaseStep & {
  kind: "choice";
  code?: string;
  options: {
    value: string;
    label: string;
  }[];
  correctAnswer: string;
  successFeedback: string;
  errorFeedback: string;
};

export type ShortAnswerStep = BaseStep & {
  kind: "short-answer";
  code?: string;
  acceptedAnswers: string[][];
  successFeedback: string;
  errorFeedback: string;
};

// Which compiler mode grades a code step. "typescript" is the bare noLib
// worker; "react" adds JSX, es2020+dom libs, and @types/react.
export type ExerciseLanguage = "typescript" | "react";

export type CodeStep = BaseStep & {
  kind: "code";
  starterCode: string;
  language?: ExerciseLanguage;
  requiredPatterns: {
    pattern: string;
    message: string;
  }[];
};

export type ExplanationStep = BaseStep & {
  kind: "explanation";
  criteria: {
    id: string;
    label: string;
    terms: string[];
  }[];
  modelAnswer: string;
};

export type LessonStep =
  | ReadingStep
  | ChoiceStep
  | ShortAnswerStep
  | CodeStep
  | ExplanationStep;

export type Lesson = {
  id: string;
  block: string;
  title: string;
  summary: string;
  conceptIds: string[];
  steps: LessonStep[];
};

// An interleaved drill item: a scenario where the learner must first identify
// which technique applies, not apply a pre-named one. conceptId points at the
// lesson that teaches the right answer so misses can be sent back to it.
export type DrillItem = {
  id: string;
  conceptId: string;
  prompt: string;
  code?: string;
  options: { value: string; label: string }[];
  correctAnswer: string;
  rationale: string;
};

// A technology track: one folder of lessons/drills under src/content/<id>/.
// Lesson ids must stay globally unique across tracks (progress is keyed by
// lesson id, so tracks share one progress store with no migration).
export type Track = {
  id: string;
  title: string;
  lessons: Lesson[];
  drills: DrillItem[];
};

export type CompactDiagnostic = {
  code: number;
  category: "error" | "warning" | "suggestion" | "message";
  message: string;
  line: number;
  column: number;
};

export type ExerciseCheck = {
  passed: boolean;
  message: string;
};
