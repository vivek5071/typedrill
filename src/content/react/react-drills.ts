import type { DrillItem } from "../../learning/types";

// Interleaved across the React track. As with the TypeScript drills, the
// skill is choosing the right tool, so wrong options are plausible
// neighbours. conceptId points at the lesson that reteaches a miss.
export const reactDrills: DrillItem[] = [
  {
    id: "nullable-user-state",
    conceptId: "react-usestate",
    prompt:
      "State starts empty and later holds a loaded User. Which declaration is right?",
    options: [
      { value: "union", label: "useState<User | null>(null)" },
      { value: "plain-null", label: "useState(null)" },
      { value: "cast", label: "useState({} as User)" },
      { value: "bare", label: "useState<User>()" },
    ],
    correctAnswer: "union",
    rationale:
      "The union declares both lifetimes of the state up front. useState(null) locks the type to null; the cast pretends an empty object is a User; useState<User>() makes the state User | undefined and lies about the empty case being intentional null.",
  },
  {
    id: "prop-renderable-content",
    conceptId: "react-typing-props",
    prompt:
      "A prop should accept anything a component can render — elements, strings, numbers, or nothing. Which type?",
    options: [
      { value: "reactnode", label: "ReactNode" },
      { value: "jsx-element", label: "JSX.Element" },
      { value: "string", label: "string" },
      { value: "reactelement", label: "ReactElement" },
    ],
    correctAnswer: "reactnode",
    rationale:
      "ReactNode is the full set of renderable things, including strings, numbers, null, and fragments. JSX.Element and ReactElement only accept created elements, so plain text callers are rejected.",
  },
  {
    id: "typed-input-event",
    conceptId: "react-event-types",
    prompt:
      "An extracted change handler must read event.target.value from an <input> with no implicit any. How do you type the parameter?",
    options: [
      { value: "change-event", label: "ChangeEvent<HTMLInputElement>" },
      { value: "event", label: "Event" },
      { value: "any", label: "any, handlers are untyped" },
      { value: "mouse-event", label: "MouseEvent<HTMLInputElement>" },
    ],
    correctAnswer: "change-event",
    rationale:
      "ChangeEvent with the input element generic types target so value exists and is a string. The native Event has an untyped target, any turns checking off, and MouseEvent is the wrong event kind for onChange.",
  },
  {
    id: "interval-id-home",
    conceptId: "react-refs",
    prompt:
      "A component stores a setInterval id so it can clear it later. The UI never shows it. Where does it live?",
    options: [
      { value: "ref", label: "useRef<number | null>(null)" },
      { value: "state", label: "useState<number | null>(null)" },
      { value: "module", label: "A module-level variable" },
      { value: "window", label: "A property on window" },
    ],
    correctAnswer: "ref",
    rationale:
      "A ref persists across renders without causing them — right for bookkeeping the UI never shows. State would re-render on every start/stop; module and window variables are shared across all instances of the component.",
  },
  {
    id: "actions-with-payloads",
    conceptId: "react-reducer-actions",
    prompt:
      "A reducer handles several update kinds, each with a different payload. How do you type the action?",
    options: [
      {
        value: "discriminated",
        label: "A discriminated union, one member per action",
      },
      { value: "string-payload", label: "{ type: string; payload?: unknown }" },
      { value: "enum", label: "An enum of action names" },
      { value: "any", label: "any, reducers validate at runtime" },
    ],
    correctAnswer: "discriminated",
    rationale:
      "One union member per action gives dispatch call-site checking and per-case payload narrowing. A string type accepts typos and unknown payloads everywhere; an enum names actions but carries no payloads; any checks nothing.",
  },
  {
    id: "linked-list-props",
    conceptId: "react-generic-components",
    prompt:
      "A List component takes items and a renderItem callback that must receive the same element type. What links them?",
    options: [
      { value: "generic", label: "A type parameter: items: T[], renderItem: (item: T) => ReactNode" },
      { value: "unknown", label: "unknown[] and narrowing inside the callback" },
      { value: "any", label: "any[], the caller knows the type" },
      { value: "overloads", label: "One overload per supported item type" },
    ],
    correctAnswer: "generic",
    rationale:
      "The type parameter is inferred from items at each call site and renderItem is checked against it, so the props always agree. unknown forces every caller to narrow, any silently permits mismatches, and overloads cap what callers can pass.",
  },
];
