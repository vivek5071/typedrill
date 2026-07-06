import { describe, expect, it } from "vitest";
import { EXPORT_VERSION, parseLearnerExport } from "./export";

const validBundle = {
  version: EXPORT_VERSION,
  exportedAt: "2026-06-22T00:00:00.000Z",
  progress: [
    {
      conceptId: "inference-and-widening",
      currentStepIndex: 2,
      masteryLevel: "learning",
      intervalIndex: 0,
      dueAt: null,
      completedStepIds: ["mental-model", "worked-example"],
      updatedAt: "2026-06-22T00:00:00.000Z",
    },
  ],
  attempts: [
    {
      id: "a1",
      conceptId: "inference-and-widening",
      stepId: "worked-example",
      answer: "string",
      outcome: "correct",
      assistanceLevel: "independent",
      submittedAt: "2026-06-22T00:00:00.000Z",
    },
  ],
};

describe("parseLearnerExport", () => {
  it("accepts a well-formed bundle", () => {
    const parsed = parseLearnerExport(JSON.stringify(validBundle));
    expect(parsed.progress[0]?.conceptId).toBe("inference-and-widening");
    expect(parsed.attempts).toHaveLength(1);
  });

  it("rejects an unknown export version", () => {
    const wrong = { ...validBundle, version: 99 };
    expect(() => parseLearnerExport(JSON.stringify(wrong))).toThrow();
  });

  it("rejects a record with an invalid enum value", () => {
    const bad = {
      ...validBundle,
      attempts: [{ ...validBundle.attempts[0], outcome: "maybe" }],
    };
    expect(() => parseLearnerExport(JSON.stringify(bad))).toThrow();
  });

  it("rejects non-JSON input", () => {
    expect(() => parseLearnerExport("not json")).toThrow();
  });
});
