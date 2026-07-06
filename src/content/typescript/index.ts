import type { Lesson } from "../../learning/types";
import { inferenceAndWideningLesson } from "./inference-and-widening";
import { safeValuesLesson } from "./safe-values";
import { discriminatedUnionLesson } from "./discriminated-unions";

// Curriculum order. The dashboard and router read from this list.
export const lessons: Lesson[] = [
  inferenceAndWideningLesson,
  safeValuesLesson,
  discriminatedUnionLesson,
];

export function getLesson(id: string): Lesson | undefined {
  return lessons.find((lesson) => lesson.id === id);
}
