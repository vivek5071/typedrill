import { describe, expect, it } from "vitest";
import { shuffleItems, summarizeDrill } from "./drill";

describe("shuffleItems", () => {
  it("returns a permutation with the same members", () => {
    const input = [1, 2, 3, 4, 5];
    const out = shuffleItems(input, () => 0.42);
    expect([...out].sort()).toEqual(input);
    expect(out).not.toBe(input);
  });

  it("does not mutate the input", () => {
    const input = [1, 2, 3];
    shuffleItems(input, () => 0.1);
    expect(input).toEqual([1, 2, 3]);
  });
});

describe("summarizeDrill", () => {
  it("counts correct answers and dedupes concepts to revisit", () => {
    const summary = summarizeDrill([
      { conceptId: "a", passed: true },
      { conceptId: "b", passed: false },
      { conceptId: "b", passed: false },
      { conceptId: "c", passed: false },
    ]);
    expect(summary).toEqual({
      correct: 1,
      total: 4,
      conceptsToRevisit: ["b", "c"],
    });
  });

  it("reports no revisits on a clean run", () => {
    const summary = summarizeDrill([{ conceptId: "a", passed: true }]);
    expect(summary.conceptsToRevisit).toEqual([]);
  });
});
