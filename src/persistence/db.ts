import Dexie, { type EntityTable } from "dexie";
import { z } from "zod";
import type {
  AssistanceLevel,
  AttemptOutcome,
  Confidence,
  MasteryLevel,
} from "../learning/types";

export type StoredAttempt = {
  id: string;
  conceptId: string;
  stepId: string;
  answer: string;
  outcome: AttemptOutcome;
  assistanceLevel: AssistanceLevel;
  confidence?: Confidence | undefined;
  submittedAt: string;
};

export type StoredProgress = {
  conceptId: string;
  currentStepIndex: number;
  masteryLevel: MasteryLevel;
  intervalIndex: number;
  dueAt: string | null;
  completedStepIds: string[];
  updatedAt: string;
};

export const progressSchema = z.object({
  conceptId: z.string(),
  currentStepIndex: z.number().int().nonnegative(),
  masteryLevel: z.enum(["new", "learning", "usable", "interview-ready"]),
  intervalIndex: z.number().int().nonnegative(),
  dueAt: z.string().nullable(),
  completedStepIds: z.array(z.string()),
  updatedAt: z.string(),
});

export const attemptSchema = z.object({
  id: z.string(),
  conceptId: z.string(),
  stepId: z.string(),
  answer: z.string(),
  outcome: z.enum(["correct", "partially-correct", "incorrect", "skipped"]),
  assistanceLevel: z.enum([
    "independent",
    "orientation-hint",
    "targeted-hint",
    "strategy-hint",
    "partial-solution",
    "full-solution",
  ]),
  confidence: z.enum(["low", "medium", "high"]).optional(),
  submittedAt: z.string(),
});

class TypeDrillDatabase extends Dexie {
  attempts!: EntityTable<StoredAttempt, "id">;
  progress!: EntityTable<StoredProgress, "conceptId">;

  constructor() {
    super("typedrill");
    this.version(1).stores({
      attempts: "id, conceptId, stepId, submittedAt",
      progress: "conceptId, dueAt, masteryLevel",
    });
  }
}

export const db = new TypeDrillDatabase();

// A single listener notified after any write, so a sync layer can mirror the
// store to disk without db.ts depending on it (keeps persistence decoupled).
let changeListener: (() => void) | null = null;

export function setChangeListener(listener: () => void) {
  changeListener = listener;
}

export function notifyChange() {
  changeListener?.();
}

export function makeInitialProgress(lessonId: string): StoredProgress {
  return {
    conceptId: lessonId,
    currentStepIndex: 0,
    masteryLevel: "learning",
    intervalIndex: 0,
    dueAt: null,
    completedStepIds: [],
    updatedAt: new Date(0).toISOString(),
  };
}

export async function loadProgress(lessonId: string): Promise<StoredProgress> {
  const stored = await db.progress.get(lessonId);
  const initial = makeInitialProgress(lessonId);

  if (!stored) {
    return initial;
  }

  const parsed = progressSchema.safeParse(stored);
  return parsed.success ? parsed.data : initial;
}

export async function loadAllProgress(): Promise<StoredProgress[]> {
  const stored = await db.progress.toArray();
  return stored.flatMap((record) => {
    const parsed = progressSchema.safeParse(record);
    return parsed.success ? [parsed.data] : [];
  });
}

export async function saveProgress(progress: StoredProgress) {
  await db.progress.put(progress);
  notifyChange();
}

export async function recordAttempt(attempt: StoredAttempt) {
  await db.attempts.put(attempt);
  notifyChange();
}

export async function loadAttempts(lessonId?: string) {
  const collection = lessonId
    ? db.attempts.where("conceptId").equals(lessonId)
    : db.attempts.toCollection();

  return collection.reverse().sortBy("submittedAt");
}

export async function resetLearningData() {
  await db.transaction("rw", db.attempts, db.progress, async () => {
    await db.attempts.clear();
    await db.progress.clear();
  });
  notifyChange();
}
