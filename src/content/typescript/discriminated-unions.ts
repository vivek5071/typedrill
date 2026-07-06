import type { Lesson } from "../../learning/types";

const uiStateType = `type UIState =
  | { status: "loading" }
  | { status: "success"; data: string }
  | { status: "error"; message: string };`;

const workedExample = `${uiStateType}

function render(state: UIState): string {
  if (state.status === "success") {
    return state.data;
  }

  if (state.status === "error") {
    return state.message;
  }

  return "Loading...";
}`;

const fadedExample = `${uiStateType}

function render(state: UIState): string {
  if (state.status === "loading") {
    return "Loading...";
  }

  if (state.status === "success") {
    return ______;
  }

  return ______;
}`;

const independentExercise = `type UIState =
  | { status: "loading" }
  | { status: "success"; data: string }
  | { status: "empty" }
  | { status: "error"; message: string };

function assertNever(value: never): never {
  throw value;
}

function render(state: UIState): string {
  switch (state.status) {
    case "loading":
      return "Loading...";
    case "success":
      return state.data;
    case "error":
      return state.message;
    default:
      return assertNever(state);
  }
}`;

export const discriminatedUnionLesson: Lesson = {
  id: "discriminated-ui-states",
  block: "Block 2 · Unions and narrowing",
  title: "Make impossible UI states impossible",
  summary:
    "Connect a literal status to the exact data available in each UI state.",
  conceptIds: [
    "literal-unions",
    "discriminated-unions",
    "control-flow-narrowing",
    "never-exhaustiveness",
  ],
  steps: [
    {
      id: "pretest",
      kind: "choice",
      stage: "pretest",
      eyebrow: "Guess first",
      title: 'Can this type represent status "success" with no data?',
      instruction:
        "We have not covered this yet. Guess from instinct; a wrong guess still sharpens the lesson that follows.",
      code: `type State = {
  status: "loading" | "success" | "error";
  data?: string;
  message?: string;
};`,
      options: [
        { value: "yes", label: "Yes, the optional fields allow it" },
        { value: "no", label: "No, success requires data" },
        { value: "strict", label: "Only without strict mode" },
      ],
      correctAnswer: "yes",
      successFeedback:
        "Exactly. Optional fields permit invalid combinations like success without data. Discriminated unions fix that, coming up.",
      errorFeedback:
        "Good guess. The answer is yes: optional fields allow success with no data, an invalid state. The lesson shows how discriminated unions make that impossible.",
      hints: [],
    },
    {
      id: "mental-model",
      kind: "reading",
      stage: "mental-model",
      eyebrow: "Mental model",
      title: "The status tells TypeScript which shape you have",
      instruction:
        "Read this once. Then move on without trying to memorize the wording.",
      body: [
        "A discriminated union is a union of object shapes that share one literal property. Here, that property is status.",
        "When code checks status, TypeScript removes the impossible shapes. The remaining properties become safe without assertions.",
      ],
      code: uiStateType,
      memoryHook: "Check the tag, unlock the shape.",
      hints: [],
    },
    {
      id: "worked-example",
      kind: "choice",
      stage: "worked-example",
      eyebrow: "Predict before reading",
      title: "What is state in the final return?",
      instruction:
        "The success and error branches return. Choose the only shape that remains.",
      code: workedExample,
      options: [
        { value: "loading", label: '{ status: "loading" }' },
        { value: "success", label: '{ status: "success"; data: string }' },
        { value: "ui-state", label: "The full UIState union" },
      ],
      correctAnswer: "loading",
      successFeedback:
        "Correct. Returning branches eliminate success and error, leaving only loading.",
      errorFeedback:
        "Follow control flow, not the original annotation. The two earlier branches return.",
      hints: [
        "Cross out each shape handled by a branch that returns.",
        "Both success and error are gone before the final return.",
      ],
    },
    {
      id: "faded-example",
      kind: "short-answer",
      stage: "faded-example",
      eyebrow: "Faded example",
      title: "Fill both returns",
      instruction:
        "Enter the two expressions separated by a comma, for example: first, second.",
      code: fadedExample,
      acceptedAnswers: [
        ["state.data", "state.message"],
        ["data", "message"],
      ],
      successFeedback:
        "Yes. Success exposes data. After loading and success return, the final state must be error and exposes message.",
      errorFeedback:
        "Match each property to the object shape that declares it.",
      hints: [
        "The success shape carries data.",
        "The only final shape is error, which carries message.",
      ],
    },
    {
      id: "independent-exercise",
      kind: "code",
      stage: "independent-exercise",
      eyebrow: "Independent exercise",
      title: "Restore exhaustiveness",
      instruction:
        'A new "empty" state was added. Make the switch exhaustive without using any or a type assertion.',
      starterCode: independentExercise,
      requiredPatterns: [
        {
          pattern: String.raw`case\s+["']empty["']\s*:`,
          message: 'Add a case for status "empty".',
        },
        {
          pattern: String.raw`return\s+["'][^"']*(?:empty|no\s+(?:data|results|items))[^"']*["']\s*;`,
          message: "Return a user-facing empty-state message from that case.",
        },
      ],
      hints: [
        "The compiler error at assertNever tells you which state remains.",
        'Add case "empty" before the error case or default branch.',
        'For example, the branch may return "No data".',
      ],
    },
    {
      id: "explain-back",
      kind: "explanation",
      stage: "explain-back",
      eyebrow: "Explain it back",
      title: "Why does assertNever catch forgotten states?",
      instruction:
        "Explain in your own words. Two precise sentences are enough.",
      criteria: [
        {
          id: "elimination",
          label: "Mentions that handled cases are eliminated or narrowed away",
          terms: ["eliminate", "eliminated", "narrow", "narrowed", "handled", "remaining"],
        },
        {
          id: "never",
          label: "Explains that an exhaustive default should receive never",
          terms: ["never", "impossible", "no states", "nothing left"],
        },
        {
          id: "new-state",
          label: "Connects a forgotten new variant to a compiler error",
          terms: ["new state", "forgot", "missing case", "compiler", "type error", "error"],
        },
      ],
      modelAnswer:
        "Each handled case narrows that variant away. If every variant is handled, the default receives never; when a new state is forgotten, it remains assignable to state and TypeScript rejects passing it to assertNever.",
      hints: [
        "Describe what remains after every case has been handled.",
        "What type should state have when no variant remains?",
      ],
    },
    {
      id: "interview-follow-up",
      kind: "explanation",
      stage: "interview-follow-up",
      eyebrow: "Senior interview follow-up",
      title: "Why not use one object full of optional properties?",
      instruction:
        "Compare the safety of the union with { status: string; data?: string; message?: string }.",
      criteria: [
        {
          id: "invalid-states",
          label: "Mentions impossible or invalid combinations",
          terms: ["invalid", "impossible", "combination", "mismatch", "wrong state"],
        },
        {
          id: "required-data",
          label: "Explains that each variant requires its own data",
          terms: ["required", "guarantee", "must", "data", "message"],
        },
        {
          id: "narrowing",
          label: "Connects the status check to safe narrowing",
          terms: ["narrow", "status", "discriminant", "safe", "type"],
        },
      ],
      modelAnswer:
        "Optional properties allow invalid combinations, such as success without data or loading with an error message. A discriminated union makes each variant require exactly its valid fields, and checking status narrows the object safely.",
      hints: [
        "Imagine status is success but data is missing.",
        "Think about which combinations the optional-property object permits.",
      ],
    },
  ],
};
