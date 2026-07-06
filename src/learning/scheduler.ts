import type { AssistanceLevel, AttemptOutcome } from "./types";

export const intervalsInMinutes = [
  10,
  24 * 60,
  3 * 24 * 60,
  7 * 24 * 60,
  14 * 24 * 60,
  30 * 24 * 60,
] as const;

type ScheduleInput = {
  now: Date;
  currentIntervalIndex: number;
  outcome: AttemptOutcome;
  assistanceLevel: AssistanceLevel;
  isTransfer?: boolean;
  criticalMisconception?: boolean;
};

export type ScheduleResult = {
  intervalIndex: number;
  dueAt: string;
  reason: string;
};

function clampIndex(index: number) {
  return Math.max(0, Math.min(index, intervalsInMinutes.length - 1));
}

export function scheduleNextReview(input: ScheduleInput): ScheduleResult {
  let intervalIndex = clampIndex(input.currentIntervalIndex);
  let reason = "Kept the current review interval.";

  if (input.outcome === "incorrect" || input.outcome === "skipped") {
    intervalIndex = 0;
    reason = "Incorrect or skipped answers return to the shortest interval.";
  } else if (
    input.assistanceLevel === "partial-solution" ||
    input.assistanceLevel === "full-solution"
  ) {
    intervalIndex = clampIndex(intervalIndex - 1);
    reason = "Solution-level help shortens the next review interval.";
  } else if (input.assistanceLevel === "independent") {
    intervalIndex = clampIndex(intervalIndex + (input.isTransfer ? 2 : 1));
    reason = input.isTransfer
      ? "Independent transfer success advanced two intervals."
      : "Independent success advanced one interval.";
  }

  let delayMinutes = intervalsInMinutes[intervalIndex] ?? intervalsInMinutes[0];

  if (input.criticalMisconception) {
    delayMinutes = Math.min(delayMinutes, 3 * 24 * 60);
    reason += " A critical misconception caps the delay at three days.";
  }

  return {
    intervalIndex,
    dueAt: new Date(input.now.getTime() + delayMinutes * 60_000).toISOString(),
    reason,
  };
}
