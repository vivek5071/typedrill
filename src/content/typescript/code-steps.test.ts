import { describe, expect, it } from "vitest";
import { check } from "../../workers/checkCode";
import { evaluateCodePatterns } from "../../learning/evaluator";
import type { CodeStep } from "../../learning/types";
import { typescriptTrack } from "./index";

// Mirror of the react track's code-steps test: AGENTS.md requires every code
// step's starter to error and its intended solution to type-check clean
// against that step's exact grading options (here, noLib typescript mode).
const solutions: Record<string, string> = {
  "inference-and-widening": `const ROLES = ["admin", "editor"] as const;

function grant(role: "admin" | "editor"): boolean {
  return role === "admin";
}

const ok = grant(ROLES[0]);`,

  "safe-values-and-narrowing": `function describeValue(value: unknown): string {
  if (typeof value === "string") {
    return value;
  }

  return "other";
}`,

  "discriminated-ui-states": `type UIState =
  | { status: "loading" }
  | { status: "success"; data: string }
  | { status: "empty" }
  | { status: "error"; message: string };

function assertNever(value: never): never {
  throw value;
}

function render(state: UIState): string {
  switch (state.status) {
    case "loading":
      return "Loading...";
    case "success":
      return state.data;
    case "empty":
      return "No data";
    case "error":
      return state.message;
    default:
      return assertNever(state);
  }
}`,
};

const codeSteps = typescriptTrack.lessons.map((lesson) => {
  const step = lesson.steps.find((s): s is CodeStep => s.kind === "code");
  if (!step) throw new Error(`Lesson ${lesson.id} has no code step`);
  return { lessonId: lesson.id, step };
});

describe("typescript track code steps", () => {
  it("covers every lesson with a solution", () => {
    expect(Object.keys(solutions).sort()).toEqual(
      codeSteps.map(({ lessonId }) => lessonId).sort(),
    );
  });

  it.each(codeSteps)("$lessonId: starter does not type-check", ({ step }) => {
    expect(check(step.starterCode, step.language ?? "typescript").length)
      .toBeGreaterThan(0);
  });

  it.each(codeSteps)(
    "$lessonId: solution type-checks clean",
    ({ lessonId, step }) => {
      expect(check(solutions[lessonId]!, step.language ?? "typescript"))
        .toEqual([]);
    },
  );

  it.each(codeSteps)(
    "$lessonId: solution satisfies every required pattern",
    ({ lessonId, step }) => {
      const failed = evaluateCodePatterns(
        solutions[lessonId]!,
        step.requiredPatterns,
      ).filter((result) => !result.passed);
      expect(failed).toEqual([]);
    },
  );
});
