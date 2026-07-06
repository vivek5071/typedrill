import { describe, expect, it } from "vitest";
import { discriminatedUnionLesson } from "../content/typescript/discriminated-unions";
import {
  evaluateCodePatterns,
  evaluateExplanation,
  evaluateShortAnswer,
} from "./evaluator";
import type {
  CodeStep,
  ExplanationStep,
  ShortAnswerStep,
} from "./types";

function stepById<T>(id: string) {
  const step = discriminatedUnionLesson.steps.find(
    (candidate) => candidate.id === id,
  );

  if (!step) {
    throw new Error(`Missing test lesson step: ${id}`);
  }

  return step as T;
}

describe("lesson evaluators", () => {
  it("accepts the two faded-example properties", () => {
    const step = stepById<ShortAnswerStep>("faded-example");

    expect(evaluateShortAnswer("state.data, state.message", step).passed).toBe(
      true,
    );
  });

  it("requires every explanation criterion", () => {
    const step = stepById<ExplanationStep>("explain-back");
    const answer =
      "Handled cases are narrowed away. An exhaustive default receives never, so a missing case creates a compiler error.";

    expect(evaluateExplanation(answer, step).passed).toBe(true);
    expect(evaluateExplanation("It checks the state.", step).passed).toBe(false);
  });

  it("detects the empty branch in an exhaustive switch", () => {
    const step = stepById<CodeStep>("independent-exercise");
    const code = `${step.starterCode.replace(
      'case "error":',
      'case "empty":\n      return "No data";\n    case "error":',
    )}`;

    expect(
      evaluateCodePatterns(code, step.requiredPatterns).every(
        (check) => check.passed,
      ),
    ).toBe(true);
  });
});
