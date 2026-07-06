import { describe, expect, it } from "vitest";
import type { StoredProgress } from "../persistence/db";
import {
  buildReviewItems,
  getDueReviews,
  masteryAfterReview,
  summarizeReview,
} from "./review";
import type { Lesson, LessonStep } from "./types";

const steps: LessonStep[] = [
  {
    id: "pretest",
    kind: "choice",
    stage: "pretest",
    eyebrow: "",
    title: "",
    instruction: "",
    hints: [],
    options: [{ value: "a", label: "a" }],
    correctAnswer: "a",
    successFeedback: "",
    errorFeedback: "",
  },
  {
    id: "mm",
    kind: "reading",
    stage: "mental-model",
    eyebrow: "",
    title: "",
    instruction: "",
    hints: [],
    body: [],
  },
  {
    id: "choice",
    kind: "choice",
    stage: "worked-example",
    eyebrow: "",
    title: "",
    instruction: "",
    hints: [],
    options: [{ value: "a", label: "a" }],
    correctAnswer: "a",
    successFeedback: "",
    errorFeedback: "",
  },
  {
    id: "code",
    kind: "code",
    stage: "independent-exercise",
    eyebrow: "",
    title: "",
    instruction: "",
    hints: [],
    starterCode: "",
    requiredPatterns: [],
  },
];

const lesson: Lesson = {
  id: "lesson-a",
  block: "Block 0",
  title: "A",
  summary: "",
  conceptIds: [],
  steps,
};

function progress(over: Partial<StoredProgress>): StoredProgress {
  return {
    conceptId: "lesson-a",
    currentStepIndex: steps.length,
    masteryLevel: "usable",
    intervalIndex: 1,
    dueAt: null,
    completedStepIds: [],
    updatedAt: "",
    ...over,
  };
}

const now = new Date("2026-06-22T12:00:00.000Z");

describe("getDueReviews", () => {
  it("returns a completed lesson whose dueAt has passed", () => {
    const due = getDueReviews(
      [progress({ dueAt: "2026-06-22T11:00:00.000Z" })],
      [lesson],
      now,
    );
    expect(due.map((d) => d.lesson.id)).toEqual(["lesson-a"]);
  });

  it("excludes lessons due in the future", () => {
    const due = getDueReviews(
      [progress({ dueAt: "2026-06-23T12:00:00.000Z" })],
      [lesson],
      now,
    );
    expect(due).toEqual([]);
  });

  it("excludes lessons that are not finished", () => {
    const due = getDueReviews(
      [progress({ dueAt: "2026-06-22T11:00:00.000Z", currentStepIndex: 1 })],
      [lesson],
      now,
    );
    expect(due).toEqual([]);
  });

  it("sorts the most overdue first", () => {
    const due = getDueReviews(
      [
        progress({ conceptId: "lesson-a", dueAt: "2026-06-22T11:00:00.000Z" }),
        progress({ conceptId: "lesson-a", dueAt: "2026-06-20T11:00:00.000Z" }),
      ],
      [lesson],
      now,
    );
    expect(due[0]?.progress.dueAt).toBe("2026-06-20T11:00:00.000Z");
  });
});

describe("buildReviewItems", () => {
  it("keeps only the prediction and production steps", () => {
    expect(buildReviewItems(lesson).map((s) => s.id)).toEqual(["choice", "code"]);
  });
});

describe("summarizeReview", () => {
  it("is correct and independent only when every item passed", () => {
    expect(summarizeReview([true, true])).toEqual({
      outcome: "correct",
      assistanceLevel: "independent",
    });
    expect(summarizeReview([true, false]).outcome).toBe("incorrect");
    expect(summarizeReview([]).outcome).toBe("incorrect");
  });
});

describe("masteryAfterReview", () => {
  it("promotes a usable concept to interview-ready on success", () => {
    expect(masteryAfterReview("usable", "correct")).toBe("interview-ready");
  });

  it("drops back to learning on a miss", () => {
    expect(masteryAfterReview("interview-ready", "incorrect")).toBe("learning");
  });
});
