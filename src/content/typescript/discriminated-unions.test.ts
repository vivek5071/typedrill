import { describe, expect, it } from "vitest";
import type { LessonStep } from "../../learning/types";
import { discriminatedUnionLesson } from "./discriminated-unions";

function visibleCode(step: LessonStep) {
  if ("code" in step) {
    return step.code;
  }

  if (step.kind === "code") {
    return step.starterCode;
  }

  return undefined;
}

describe("discriminated union lesson content", () => {
  it("shows the UIState declaration in every snippet that references it", () => {
    const incompleteSteps = discriminatedUnionLesson.steps
      .filter((step) => {
        const code = visibleCode(step);

        return code?.includes("UIState") && !code.includes("type UIState");
      })
      .map((step) => step.id);

    expect(incompleteSteps).toEqual([]);
  });
});
