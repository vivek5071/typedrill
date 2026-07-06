import type { Track } from "../../learning/types";
import { typingPropsLesson } from "./typing-props";
import { typingUseStateLesson } from "./typing-usestate";
import { typingEventsLesson } from "./typing-events";
import { typingRefsLesson } from "./typing-refs";
import { typingReducersLesson } from "./typing-reducers";
import { genericComponentsLesson } from "./generic-components";
import { reactDrills } from "./react-drills";

// Lessons in curriculum order. The track registry in ../index.ts reads this.
export const reactTrack: Track = {
  id: "react",
  title: "React + TypeScript",
  lessons: [
    typingPropsLesson,
    typingUseStateLesson,
    typingEventsLesson,
    typingRefsLesson,
    typingReducersLesson,
    genericComponentsLesson,
  ],
  drills: reactDrills,
};
