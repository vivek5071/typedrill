import type { StoredProgress } from "../persistence/db";
import type { AssistanceLevel, AttemptOutcome, Lesson, LessonStep } from "./types";

// Reviews only re-serve effortful retrieval: a prediction and a production item.
export type ReviewStep = Extract<LessonStep, { kind: "choice" } | { kind: "code" }>;

export type DueReview = {
  lesson: Lesson;
  progress: StoredProgress;
};

export function isLessonComplete(
  lesson: Lesson,
  progress: StoredProgress,
): boolean {
  return progress.currentStepIndex >= lesson.steps.length;
}

// A completed lesson is due when its scheduled dueAt has passed. Reviews only
// retrieve concepts the learner already finished, never unstarted ones.
export function getDueReviews(
  progressList: StoredProgress[],
  lessons: Lesson[],
  now: Date,
): DueReview[] {
  const byId = new Map(lessons.map((lesson) => [lesson.id, lesson]));

  return progressList
    .flatMap((progress) => {
      const lesson = byId.get(progress.conceptId);
      if (!lesson || !progress.dueAt) return [];
      if (new Date(progress.dueAt).getTime() > now.getTime()) return [];
      if (!isLessonComplete(lesson, progress)) return [];
      return [{ lesson, progress }];
    })
    .sort((a, b) => (a.progress.dueAt ?? "").localeCompare(b.progress.dueAt ?? ""));
}

// Retrieval set: one prediction (choice) and one production (code) item.
// Readings, explanations, and the pre-instruction pretest are skipped.
export function buildReviewItems(lesson: Lesson): ReviewStep[] {
  return lesson.steps.filter(
    (step): step is ReviewStep =>
      step.stage !== "pretest" &&
      (step.kind === "choice" || step.kind === "code"),
  );
}

export function summarizeReview(itemsPassed: boolean[]): {
  outcome: AttemptOutcome;
  assistanceLevel: AssistanceLevel;
} {
  const allPassed =
    itemsPassed.length > 0 && itemsPassed.every((passed) => passed);

  // Reviews offer no hints, so a success is always independent retrieval.
  return {
    outcome: allPassed ? "correct" : "incorrect",
    assistanceLevel: "independent",
  };
}

export function masteryAfterReview(
  current: StoredProgress["masteryLevel"],
  outcome: AttemptOutcome,
): StoredProgress["masteryLevel"] {
  if (outcome === "correct") {
    // A delayed, independent success is the strongest mastery signal.
    return current === "usable" || current === "interview-ready"
      ? "interview-ready"
      : "usable";
  }

  // A missed review means the concept was not retained; step back to learning.
  return "learning";
}
