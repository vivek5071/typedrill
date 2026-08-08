import { describe, expect, it } from "vitest";
import type { LessonStage } from "../learning/types";
import { drills, getLesson, lessons, tracks } from "./index";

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
          // One accepted value per blank, or the step is unanswerable.
          const blanks = step.code?.match(/______/g)?.length ?? 0;
          for (const accepted of step.acceptedAnswers) {
            expect(`${lesson.id}/${step.id}: ${accepted.length}`).toBe(
              `${lesson.id}/${step.id}: ${blanks}`,
            );
          }
        }

        if (step.kind === "choice") {
          const values = step.options.map((option) => option.value);
          expect(values).toContain(step.correctAnswer);
        }
      }
    }
  });

  it("points every drill at a real lesson and a real option", () => {
    const ids = drills.map((drill) => drill.id);
    expect(new Set(ids).size).toBe(ids.length);

    for (const drill of drills) {
      expect(getLesson(drill.conceptId)?.id).toBe(drill.conceptId);
      expect(drill.options.map((option) => option.value)).toContain(
        drill.correctAnswer,
      );
    }
  });
});
