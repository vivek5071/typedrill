import { z } from "zod";
import {
  attemptSchema,
  db,
  loadAllProgress,
  notifyChange,
  progressSchema,
} from "./db";

// Bump when the bundle shape changes; importers reject unknown versions.
export const EXPORT_VERSION = 1;

export const learnerExportSchema = z.object({
  version: z.literal(EXPORT_VERSION),
  exportedAt: z.string(),
  progress: z.array(progressSchema),
  attempts: z.array(attemptSchema),
});

export type LearnerExport = z.infer<typeof learnerExportSchema>;

export async function exportLearnerState(): Promise<string> {
  const [progress, attempts] = await Promise.all([
    loadAllProgress(),
    db.attempts.toArray(),
  ]);

  const bundle: LearnerExport = {
    version: EXPORT_VERSION,
    exportedAt: new Date().toISOString(),
    progress,
    attempts,
  };

  return JSON.stringify(bundle, null, 2);
}

// Validate untrusted file input before it touches the database.
export function parseLearnerExport(json: string): LearnerExport {
  return learnerExportSchema.parse(JSON.parse(json));
}

export async function importLearnerState(
  json: string,
): Promise<{ progress: number; attempts: number }> {
  const bundle = parseLearnerExport(json);

  await db.transaction("rw", db.attempts, db.progress, async () => {
    await db.progress.bulkPut(bundle.progress);
    await db.attempts.bulkPut(bundle.attempts);
  });
  notifyChange();

  return { progress: bundle.progress.length, attempts: bundle.attempts.length };
}
