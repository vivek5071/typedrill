import type { Track } from "../../learning/types";
import { inferenceAndWideningLesson } from "./inference-and-widening";
import { safeValuesLesson } from "./safe-values";
import { discriminatedUnionLesson } from "./discriminated-unions";
import { mixedDrills } from "./mixed-drills";

// Lessons in curriculum order. The track registry in ../index.ts reads this.
export const typescriptTrack: Track = {
  id: "typescript",
  title: "TypeScript",
  lessons: [
    inferenceAndWideningLesson,
    safeValuesLesson,
    discriminatedUnionLesson,
  ],
  drills: mixedDrills,
};
