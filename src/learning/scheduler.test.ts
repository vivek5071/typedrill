import { describe, expect, it } from "vitest";
import { scheduleNextReview } from "./scheduler";

const now = new Date("2026-06-22T12:00:00.000Z");

describe("scheduleNextReview", () => {
  it("returns an incorrect answer to the ten-minute interval", () => {
    const result = scheduleNextReview({
      now,
      currentIntervalIndex: 4,
      outcome: "incorrect",
      assistanceLevel: "independent",
    });

    expect(result.intervalIndex).toBe(0);
    expect(result.dueAt).toBe("2026-06-22T12:10:00.000Z");
  });

  it("advances an independent success by one interval", () => {
    const result = scheduleNextReview({
      now,
      currentIntervalIndex: 1,
      outcome: "correct",
      assistanceLevel: "independent",
    });

    expect(result.intervalIndex).toBe(2);
    expect(result.dueAt).toBe("2026-06-25T12:00:00.000Z");
  });

  it("caps critical misconceptions at three days", () => {
    const result = scheduleNextReview({
      now,
      currentIntervalIndex: 5,
      outcome: "correct",
      assistanceLevel: "targeted-hint",
      criticalMisconception: true,
    });

    expect(result.dueAt).toBe("2026-06-25T12:00:00.000Z");
  });
});
