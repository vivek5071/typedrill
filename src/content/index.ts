import type { DrillItem, Lesson, Track } from "../learning/types";
import { typescriptTrack } from "./typescript";
import { reactTrack } from "./react";

// All tracks in display order. Adding a technology = one folder under
// src/content/<track>/ exporting a Track, plus one entry here.
export const tracks: Track[] = [typescriptTrack, reactTrack];

// Flat curriculum order across tracks. registry.test.ts enforces globally
// unique lesson ids, so cross-track lookups stay unambiguous.
export const lessons: Lesson[] = tracks.flatMap((track) => track.lessons);

export const drills: DrillItem[] = tracks.flatMap((track) => track.drills);

export function getLesson(id: string): Lesson | undefined {
  return lessons.find((lesson) => lesson.id === id);
}
