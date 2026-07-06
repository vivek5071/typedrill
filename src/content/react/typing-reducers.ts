import type { Lesson } from "../../learning/types";

const actionUnion = `type CounterAction =
  | { type: "increment" }
  | { type: "reset" }
  | { type: "set"; value: number };`;

const workedExample = `${actionUnion}

function reducer(state: CounterState, action: CounterAction): CounterState {
  switch (action.type) {
    case "set":
      return { count: action.value };
    // ...
  }
}`;

const fadedExample = `type CounterAction =
  | { type: "increment" }
  | { type: ______; value: number };

function reducer(state: CounterState, action: CounterAction): CounterState {
  switch (action.type) {
    case "increment":
      return { count: state.count + 1 };
    case "set":
      return { count: ______ };
  }
}`;

const independentExercise = `import { useReducer } from "react";

type CounterState = { count: number };

// The Set 10 button dispatches an action the union does not know about.
// Add the "set" action (carrying a numeric value) and handle it.
type CounterAction =
  | { type: "increment" }
  | { type: "reset" };

function reducer(state: CounterState, action: CounterAction): CounterState {
  switch (action.type) {
    case "increment":
      return { count: state.count + 1 };
    case "reset":
      return { count: 0 };
  }
}

export function Counter() {
  const [state, dispatch] = useReducer(reducer, { count: 0 });

  return (
    <div>
      <p>{state.count}</p>
      <button onClick={() => dispatch({ type: "increment" })}>+1</button>
      <button onClick={() => dispatch({ type: "set", value: 10 })}>Set 10</button>
    </div>
  );
}`;

export const typingReducersLesson: Lesson = {
  id: "react-reducer-actions",
  block: "React Block 2 · State machines",
  title: "Reducer actions are a discriminated union",
  summary:
    "Type useReducer actions so dispatch rejects unknown actions and each case sees its own payload.",
  conceptIds: [
    "usereducer-actions",
    "discriminated-unions",
    "dispatch-typing",
  ],
  steps: [
    {
      id: "pretest",
      kind: "choice",
      stage: "pretest",
      eyebrow: "Guess first",
      title: "Does this dispatch call compile?",
      instruction:
        "We have not covered this yet. Guess from instinct; a wrong guess still sharpens the lesson that follows.",
      code: `type CounterAction = { type: "increment" } | { type: "reset" };

dispatch({ type: "set", value: 10 });`,
      options: [
        { value: "no", label: "No, the union has no set action" },
        { value: "yes", label: "Yes, extra actions reach the default case" },
        { value: "string", label: "Yes, type is just a string" },
      ],
      correctAnswer: "no",
      successFeedback:
        "Right. dispatch only accepts members of the action union, so an undeclared action is a compile error at the call site.",
      errorFeedback:
        "The answer is no. The action type is a closed union — dispatch checks every call against it, which is the whole point of typing actions.",
      hints: [],
    },
    {
      id: "mental-model",
      kind: "reading",
      stage: "mental-model",
      eyebrow: "Mental model",
      title: "The action union is the reducer's API",
      instruction:
        "Read this once. Then move on without trying to memorize the wording.",
      body: [
        "Type reducer actions as a discriminated union on type: one member per action, each carrying exactly its own payload. This is the same pattern as discriminated UI states, applied to useReducer.",
        "Two checks fall out for free: dispatch rejects any action not in the union, and switching on action.type narrows each case to its payload — action.value exists only inside the set case.",
      ],
      code: actionUnion,
      memoryHook: "One union member per action; the switch unlocks each payload.",
      hints: [],
    },
    {
      id: "worked-example",
      kind: "choice",
      stage: "worked-example",
      eyebrow: "Predict before reading",
      title: 'What is the type of action inside case "set"?',
      instruction:
        "The switch discriminates on action.type. Apply the narrowing you know from UI states.",
      code: workedExample,
      options: [
        { value: "narrowed", label: '{ type: "set"; value: number }' },
        { value: "union", label: "The full CounterAction union" },
        { value: "any", label: "any, payloads are unchecked" },
      ],
      correctAnswer: "narrowed",
      successFeedback:
        "Correct. Matching the literal narrows the union to the one member with that tag, so action.value is a number — no cast needed.",
      errorFeedback:
        "The case clause matches one literal tag, and the compiler removes every member that cannot have it.",
      hints: [
        "This is discriminated-union narrowing, exactly as with UI states.",
        "Which members of the union can have type \"set\"?",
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
        ['"set"', "action.value"],
        ["set", "action.value"],
        ['"set"', "value"],
        ["set", "value"],
      ],
      successFeedback:
        "Yes. The tag names the action, and inside its case the narrowed payload is available.",
      errorFeedback:
        "The first blank is the literal tag the case matches. The second reads the payload from the narrowed action.",
      hints: [
        "The case clause below tells you the tag's spelling.",
        "The payload lives on the action, not the state.",
      ],
    },
    {
      id: "independent-exercise",
      kind: "code",
      stage: "independent-exercise",
      eyebrow: "Independent exercise",
      title: "Add the missing action",
      instruction:
        "Extend the union with the set action carrying a numeric value, then handle it in the reducer. No any, no assertions.",
      language: "react",
      starterCode: independentExercise,
      requiredPatterns: [
        {
          pattern: String.raw`["']set["']\s*;\s*value\s*:\s*number`,
          message:
            'Add the union member { type: "set"; value: number }.',
        },
        {
          pattern: String.raw`case\s+["']set["']\s*:`,
          message: 'Handle case "set" in the reducer switch.',
        },
      ],
      hints: [
        "Add one member to CounterAction with the tag and its payload.",
        "The new case returns a state built from action.value.",
        "The compiler error at the dispatch call names the missing tag.",
      ],
    },
    {
      id: "explain-back",
      kind: "explanation",
      stage: "explain-back",
      eyebrow: "Explain it back",
      title: "What do you get from typing actions as a discriminated union?",
      instruction:
        "Explain in your own words. Two precise sentences are enough.",
      criteria: [
        {
          id: "dispatch",
          label: "Mentions dispatch rejecting undeclared actions",
          terms: ["dispatch", "reject", "call site", "unknown", "compile"],
        },
        {
          id: "narrowing",
          label: "Explains per-case payload narrowing",
          terms: ["narrow", "narrowed", "case", "payload", "value"],
        },
        {
          id: "tag",
          label: "Names the type tag as the discriminant",
          terms: ["tag", "type", "discriminant", "literal"],
        },
      ],
      modelAnswer:
        "Every dispatch call is checked against the union, so an action the reducer does not handle cannot even be dispatched. Inside the reducer, switching on the type tag narrows each case to its own member, so each payload is available exactly where it is valid and nowhere else.",
      hints: [
        "What happens at a dispatch call with a typo in the tag?",
        "What does the case clause do to the action's type?",
      ],
    },
    {
      id: "interview-follow-up",
      kind: "explanation",
      stage: "interview-follow-up",
      eyebrow: "Senior interview follow-up",
      title: "How do you keep the reducer exhaustive as actions grow?",
      instruction:
        "A teammate adds a new action next sprint. Describe what makes the compiler catch the unhandled case.",
      criteria: [
        {
          id: "never",
          label: "Uses never in a default branch",
          terms: ["never", "assertnever", "default"],
        },
        {
          id: "elimination",
          label: "Explains handled cases being narrowed away",
          terms: ["narrow", "eliminate", "handled", "remaining"],
        },
        {
          id: "compile-error",
          label: "Connects the new action to a compile error",
          terms: ["compile", "error", "new action", "forgot", "missing"],
        },
      ],
      modelAnswer:
        "Give the switch a default branch that passes the action to a function taking never. Every handled case is narrowed away, so when all actions are covered the default receives never; the moment someone adds an action without a case, that action survives to the default and the never parameter rejects it at compile time.",
      hints: [
        "This is the assertNever pattern from the discriminated unions lesson.",
        "What type remains in the default when every case is handled?",
      ],
    },
  ],
};
