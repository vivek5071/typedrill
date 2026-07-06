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

export type CodeStep = BaseStep & {
  kind: "code";
  starterCode: string;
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
