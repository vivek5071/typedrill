import type { Lesson } from "../../learning/types";

const inferenceExamples = `const [count, setCount] = useState(0);        // count: number
const [name, setName] = useState("");         // name: string
const [user, setUser] = useState<User | null>(null);`;

const workedExample = `const [items, setItems] = useState([]);

setItems(["first"]);`;

const fadedExample = `type User = { id: number; name: string };

// Starts empty, later holds the loaded user.
const [user, setUser] = useState<______>(______);`;

const independentExercise = `import { useState } from "react";

type User = { id: number; name: string };

export function Profile() {
  // The state starts as null and later holds a User. Fix the state type
  // so the click handler and the render below both type-check.
  const [user, setUser] = useState(null);

  return (
    <div>
      <button onClick={() => setUser({ id: 1, name: "Asha" })}>Load</button>
      <p>{user ? user.name : "No user yet"}</p>
    </div>
  );
}`;

export const typingUseStateLesson: Lesson = {
  id: "react-usestate",
  block: "React Block 0 · Components and props",
  title: "useState infers from the initial value",
  summary:
    "Know when useState inference is enough and when the state needs an explicit union.",
  conceptIds: ["usestate-inference", "usestate-generic", "nullable-state"],
  steps: [
    {
      id: "pretest",
      kind: "choice",
      stage: "pretest",
      eyebrow: "Guess first",
      title: "Does this call to setUser compile?",
      instruction:
        "We have not covered this yet. Guess from instinct; a wrong guess still sharpens the lesson that follows.",
      code: `const [user, setUser] = useState(null);

setUser({ id: 1, name: "Asha" });`,
      options: [
        { value: "no", label: "No, the state type is null" },
        { value: "yes", label: "Yes, the type widens on set" },
        { value: "any", label: "Yes, null infers as any" },
      ],
      correctAnswer: "no",
      successFeedback:
        "Right. useState(null) locks the state type to null, so an object can never be assigned.",
      errorFeedback:
        "The answer is no. The state type is fixed by the initial value — null here — so setUser rejects the object. The lesson shows the fix.",
      hints: [],
    },
    {
      id: "mental-model",
      kind: "reading",
      stage: "mental-model",
      eyebrow: "Mental model",
      title: "The initial value decides the state type — unless you say otherwise",
      instruction:
        "Read this once. Then move on without trying to memorize the wording.",
      body: [
        "useState infers the state type from its argument. When every future value looks like the initial one, inference alone is correct and you write nothing.",
        "When the state will later hold something the initial value cannot express — null now, a User later — pass the full union explicitly: useState<User | null>(null).",
      ],
      code: inferenceExamples,
      memoryHook: "Initial value sets the type; unions must be spelled out.",
      hints: [],
    },
    {
      id: "worked-example",
      kind: "choice",
      stage: "worked-example",
      eyebrow: "Predict before reading",
      title: "What type does items have, and does setItems compile?",
      instruction:
        "The initial value is an empty array literal. Think about what TypeScript can infer from it.",
      code: workedExample,
      options: [
        { value: "never", label: "never[] — setItems([\"first\"]) is rejected" },
        { value: "any", label: "any[] — setItems accepts anything" },
        { value: "string", label: "string[] — inferred from the later call" },
      ],
      correctAnswer: "never",
      successFeedback:
        "Correct. An empty literal gives TypeScript nothing to infer, so the element type is never and every push through setItems is rejected. useState<string[]>([]) fixes it.",
      errorFeedback:
        "An empty array carries no element information, so the type is never[] — not any, and inference never looks ahead at later calls.",
      hints: [
        "What element type can be inferred from zero elements?",
        "Inference happens at the useState call, not from later usage.",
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
      acceptedAnswers: [
        ["user | null", "null"],
        ["null | user", "null"],
        ["user|null", "null"],
        ["null|user", "null"],
      ],
      successFeedback:
        "Yes. The generic names every shape the state can hold, and the initial value is one member of that union.",
      errorFeedback:
        "The generic must cover both the empty state and the loaded state; the argument is the value it starts with.",
      hints: [
        "The state holds either a User or nothing.",
        "The initial value must belong to the union you wrote.",
      ],
    },
    {
      id: "independent-exercise",
      kind: "code",
      stage: "independent-exercise",
      eyebrow: "Independent exercise",
      title: "Type the nullable state",
      instruction:
        "Fix the useState call so loading a user and rendering the empty state both type-check. Do not use any or a type assertion.",
      language: "react",
      starterCode: independentExercise,
      requiredPatterns: [
        {
          pattern: String.raw`useState<\s*(?:User\s*\|\s*null|null\s*\|\s*User)\s*>\(\s*null\s*\)`,
          message:
            "Pass the union explicitly: useState<User | null>(null).",
        },
      ],
      hints: [
        "The state needs to hold two different shapes over its lifetime.",
        "Spell out the union as the generic argument to useState.",
        "The initial value stays null.",
      ],
    },
    {
      id: "explain-back",
      kind: "explanation",
      stage: "explain-back",
      eyebrow: "Explain it back",
      title: "Why does useState(null) break later updates?",
      instruction:
        "Explain in your own words. Two precise sentences are enough.",
      criteria: [
        {
          id: "inference",
          label: "Mentions inference from the initial value",
          terms: ["infer", "inferred", "initial value", "argument"],
        },
        {
          id: "locked",
          label: "Explains the type is fixed at the call",
          terms: ["null", "fixed", "locked", "only", "stays"],
        },
        {
          id: "union-fix",
          label: "Gives the explicit union as the fix",
          terms: ["union", "generic", "explicit", "user | null", "type argument"],
        },
      ],
      modelAnswer:
        "useState infers the state type from its initial value, so useState(null) fixes the type to null and every later object is rejected. Passing the union explicitly — useState<User | null>(null) — declares every shape the state will hold up front.",
      hints: [
        "Where does the state's type come from when no generic is written?",
        "How do you tell useState about values that arrive later?",
      ],
    },
    {
      id: "interview-follow-up",
      kind: "explanation",
      stage: "interview-follow-up",
      eyebrow: "Senior interview follow-up",
      title: "When do you annotate useState, and when do you let inference work?",
      instruction:
        "Give the rule you would state in a code review, with the common cases.",
      criteria: [
        {
          id: "infer-when",
          label: "Lets inference work when the initial value is representative",
          terms: ["infer", "representative", "matches", "enough", "primitive"],
        },
        {
          id: "annotate-when",
          label: "Annotates for unions, null starts, and empty collections",
          terms: ["union", "null", "empty array", "empty", "later"],
        },
        {
          id: "no-any",
          label: "Rejects any or assertions as the workaround",
          terms: ["any", "assertion", "as ", "avoid", "unsafe"],
        },
      ],
      modelAnswer:
        "When the initial value already has the final type — a number, a string, a populated object — inference is correct and an annotation is noise. Annotate when the initial value under-describes the state: null or undefined starts, empty arrays, and unions; and never patch the gap with any or an as assertion, because that silences exactly the checks the state needs.",
      hints: [
        "Think of useState(0) versus useState(null).",
        "What does an empty array tell the compiler about its elements?",
      ],
    },
  ],
};
