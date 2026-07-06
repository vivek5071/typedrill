import type { Lesson } from "../../learning/types";

const refPatterns = `// DOM ref: starts null, React fills it after mount.
const inputRef = useRef<HTMLInputElement>(null);

// Value ref: a mutable box that survives renders without causing them.
const timerRef = useRef<number | null>(null);`;

const workedExample = `function Stopwatch() {
  // Holds the interval id between renders. Changing it must not re-render.
  const timerRef = useRef<number | null>(null);

  function start() {
    timerRef.current = setInterval(tick, 1000);
  }

  function stop() {
    if (timerRef.current !== null) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }
}`;

const fadedExample = `// A ref that will point at the input element below.
const inputRef = useRef<______>(______);

<input ref={inputRef} />`;

const independentExercise = `import { useRef } from "react";

export function AutoFocusInput() {
  // Type this ref for the input element below, then make focusInput
  // handle the not-yet-mounted case without an assertion.
  const inputRef = useRef();

  function focusInput() {
    inputRef.current.focus();
  }

  return (
    <div>
      <input ref={inputRef} />
      <button onClick={focusInput}>Focus</button>
    </div>
  );
}`;

export const typingRefsLesson: Lesson = {
  id: "react-refs",
  block: "React Block 1 · Events and DOM",
  title: "A ref's current is null until proven otherwise",
  summary:
    "Type DOM refs and value refs, and guard current instead of asserting it away.",
  conceptIds: ["useref-dom", "useref-value", "nullable-current"],
  steps: [
    {
      id: "pretest",
      kind: "choice",
      stage: "pretest",
      eyebrow: "Guess first",
      title: "Can you call inputRef.current.focus() directly?",
      instruction:
        "We have not covered this yet. Guess from instinct; a wrong guess still sharpens the lesson that follows.",
      code: `const inputRef = useRef<HTMLInputElement>(null);

inputRef.current.focus();`,
      options: [
        { value: "no", label: "No, current may be null" },
        { value: "yes", label: "Yes, the generic guarantees an element" },
        { value: "mount", label: "Only inside useEffect" },
      ],
      correctAnswer: "no",
      successFeedback:
        "Right. current is HTMLInputElement | null, and strict mode makes you deal with the null before touching focus.",
      errorFeedback:
        "The answer is no. The initial value is null and React only attaches the element after mount, so the type of current keeps null in the union.",
      hints: [],
    },
    {
      id: "mental-model",
      kind: "reading",
      stage: "mental-model",
      eyebrow: "Mental model",
      title: "Two jobs, one hook",
      instruction:
        "Read this once. Then move on without trying to memorize the wording.",
      body: [
        "A DOM ref is typed with the element it will hold and starts null: useRef<HTMLInputElement>(null). React assigns current after mount, so its type is the element or null — guard before use.",
        "A value ref is a mutable box that persists across renders without triggering them — ids from setInterval, previous values, flags. Type it like any variable: useRef<number | null>(null).",
      ],
      code: refPatterns,
      memoryHook: "DOM ref: element-or-null. Value ref: a box renders ignore.",
      hints: [],
    },
    {
      id: "worked-example",
      kind: "choice",
      stage: "worked-example",
      eyebrow: "Predict before reading",
      title: "Why is timerRef a ref instead of state?",
      instruction:
        "Consider what would happen if the interval id lived in useState.",
      code: workedExample,
      options: [
        { value: "no-render", label: "Updating it must not cause a re-render" },
        { value: "faster", label: "Refs are faster than state" },
        { value: "typing", label: "setInterval ids cannot be typed in state" },
      ],
      correctAnswer: "no-render",
      successFeedback:
        "Correct. The id is bookkeeping, not something the UI shows — storing it in state would re-render on every start and stop for nothing.",
      errorFeedback:
        "Ask what the value is for. Nothing rendered depends on the interval id, so a render-triggering container is the wrong home for it.",
      hints: [
        "Does any JSX display the interval id?",
        "What does calling a state setter always schedule?",
      ],
    },
    {
      id: "faded-example",
      kind: "short-answer",
      stage: "faded-example",
      eyebrow: "Faded example",
      title: "Fill both blanks",
      instruction:
        "Enter the two missing pieces separated by a comma, for example: first, second.",
      code: fadedExample,
      acceptedAnswers: [["htmlinputelement", "null"]],
      successFeedback:
        "Yes. The generic is the element the ref will hold, and null is what it holds until React mounts that element.",
      errorFeedback:
        "Name the DOM element type for an <input>, and the value the ref has before mount.",
      hints: [
        "DOM element types follow the pattern HTML___Element.",
        "What is in the ref before the element exists?",
      ],
    },
    {
      id: "independent-exercise",
      kind: "code",
      stage: "independent-exercise",
      eyebrow: "Independent exercise",
      title: "Type the ref and guard the null",
      instruction:
        "Give the ref its element type and initial value, then use optional chaining in focusInput. No assertions, no any.",
      language: "react",
      starterCode: independentExercise,
      requiredPatterns: [
        {
          pattern: String.raw`useRef<\s*HTMLInputElement\s*>\(\s*null\s*\)`,
          message: "Type the ref: useRef<HTMLInputElement>(null).",
        },
        {
          pattern: String.raw`current\?\.focus\(\)`,
          message: "Guard the call with optional chaining: current?.focus().",
        },
      ],
      hints: [
        "The generic names the element the ref attaches to.",
        "The ref must start as null.",
        "?. skips the call when current is still null.",
      ],
    },
    {
      id: "explain-back",
      kind: "explanation",
      stage: "explain-back",
      eyebrow: "Explain it back",
      title: "Why does current include null in its type?",
      instruction:
        "Explain in your own words. Two precise sentences are enough.",
      criteria: [
        {
          id: "mount",
          label: "Mentions the element attaching at mount/render time",
          terms: ["mount", "render", "attach", "after", "not yet"],
        },
        {
          id: "initial",
          label: "Connects the null to the initial value",
          terms: ["null", "initial", "starts"],
        },
        {
          id: "guard",
          label: "Names guarding over asserting",
          terms: ["guard", "check", "optional chaining", "?.", "narrow"],
        },
      ],
      modelAnswer:
        "The ref starts as null and React only assigns the element once it has rendered and mounted, so there is a real window where current holds nothing. The type keeps null in the union to force a guard — optional chaining or an if check — instead of an assertion that lies about the window.",
      hints: [
        "When exactly does React put the element into the ref?",
        "What could run before that happens?",
      ],
    },
    {
      id: "interview-follow-up",
      kind: "explanation",
      stage: "interview-follow-up",
      eyebrow: "Senior interview follow-up",
      title: "State or ref — what is the deciding question?",
      instruction:
        "Give the rule you would use in a review, with an example of each.",
      criteria: [
        {
          id: "render",
          label: "Makes rendering the deciding factor",
          terms: ["render", "re-render", "display", "ui", "shows"],
        },
        {
          id: "state-case",
          label: "Puts displayed data in state",
          terms: ["state", "usestate", "displayed", "shown"],
        },
        {
          id: "ref-case",
          label: "Puts non-rendered mutable values in refs",
          terms: ["ref", "interval", "timer", "previous", "persist", "bookkeeping"],
        },
      ],
      modelAnswer:
        "The deciding question is whether the UI must update when the value changes. Data the component renders belongs in state so changes schedule a re-render; values that must survive renders without causing them — interval ids, previous props, instance-style bookkeeping — belong in refs.",
      hints: [
        "What does a state setter always do that a ref write never does?",
        "Think of a value the user never sees.",
      ],
    },
  ],
};
