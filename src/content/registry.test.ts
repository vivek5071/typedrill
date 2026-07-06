import { describe, expect, it } from "vitest";
import type { LessonStage } from "../learning/types";
import { getLesson, lessons, tracks } from "./index";

const EXPECTED_STAGES: LessonStage[] = [
  "pretest",
  "mental-model",
  "worked-example",
  "faded-example",
  "independent-exercise",
  "explain-back",
  "interview-follow-up",
];

describe("lesson registry", () => {
  it("exposes unique track ids with non-empty titles", () => {
    const ids = tracks.map((track) => track.id);
    expect(new Set(ids).size).toBe(ids.length);

    for (const track of tracks) {
      expect(track.title.length).toBeGreaterThan(0);
    }
  });

  it("exposes unique lesson ids that getLesson can resolve", () => {
    const ids = lessons.map((lesson) => lesson.id);
    expect(new Set(ids).size).toBe(ids.length);

    for (const id of ids) {
      expect(getLesson(id)?.id).toBe(id);
    }
    expect(getLesson("does-not-exist")).toBeUndefined();
  });

  it("gives every lesson the full six-stage loop in order", () => {
    for (const lesson of lessons) {
      expect(lesson.steps.map((step) => step.stage)).toEqual(EXPECTED_STAGES);
    }
  });

  it("keeps content steps well-formed", () => {
    for (const lesson of lessons) {
      for (const step of lesson.steps) {
        if (step.kind === "code") {
          expect(step.starterCode.length).toBeGreaterThan(0);
          // requiredPatterns must be valid regexes the evaluator can compile.
          for (const { pattern } of step.requiredPatterns) {
            expect(() => new RegExp(pattern, "i")).not.toThrow();
          }
        }

        if (step.kind === "short-answer") {
          expect(step.acceptedAnswers.length).toBeGreaterThan(0);
          for (const accepted of step.acceptedAnswers) {
            expect(accepted.length).toBeGreaterThan(0);
          }
        }
      }
    }
  });
});
