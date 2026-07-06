import type { Lesson } from "../../learning/types";

const mentalModelCode = `let a: any = JSON.parse("...");
a.foo.bar;          // allowed, but unsafe at runtime

let u: unknown = JSON.parse("...");
u.foo;              // rejected until you narrow u

function log(msg: string): void {}   // returns normally
function fail(msg: string): never {  // never returns
  throw new Error(msg);
}`;

const nullishCode = `const count = 0;

count ?? 5;   // ??  defaults only on null / undefined
count || 5;   // ||  defaults on every falsy value`;

const fadedExample = `// Narrow an unknown before using it.
function describe(value: unknown): string {
  if (______) {
    return "text";
  }
  if (______) {
    return "number";
  }
  return "other";
}`;

const independentExercise = `// Return a label for value without using any or a type assertion.
// Right now value is unknown and cannot be returned as a string.
// Narrow it with typeof checks so every path returns a string.

function describeValue(value: unknown): string {
  return value;
}`;

export const safeValuesLesson: Lesson = {
  id: "safe-values-and-narrowing",
  block: "Block 1 · Modeling values safely",
  title: "Model values without any: unknown, never, and ??",
  summary:
    "Keep untrusted values as unknown, separate void from never, and default only on nullish.",
  conceptIds: [
    "unknown-vs-any",
    "void-vs-never",
    "nullish-coalescing",
    "control-flow-narrowing",
  ],
  steps: [
    {
      id: "pretest",
      kind: "choice",
      stage: "pretest",
      eyebrow: "Guess first",
      title: "Can you call value.toUpperCase() right away?",
      instruction:
        "We have not covered this yet. Guess from instinct; a wrong guess still sharpens the lesson that follows.",
      code:
        "function handle(value: unknown) {\n  return value.toUpperCase();\n}",
      options: [
        { value: "yes", label: "Yes, unknown allows it" },
        { value: "narrow", label: "No, you must narrow it first" },
        { value: "nonnull", label: "Only if it is not null" },
      ],
      correctAnswer: "narrow",
      successFeedback:
        "Right. unknown blocks access until you narrow it. Here is the model.",
      errorFeedback:
        "Good guess. The answer is narrow first: unknown forbids the call until a check proves the type. That is the whole point, coming up next.",
      hints: [],
    },
    {
      id: "mental-model",
      kind: "reading",
      stage: "mental-model",
      eyebrow: "Mental model",
      title: "unknown makes you check; never means it can't return",
      instruction: "Read once for the three rules, then apply them.",
      body: [
        "any switches type-checking off: every access is allowed and unsafe values slip through. unknown keeps the value but forbids using it until you narrow it with a check such as typeof or Array.isArray.",
        "void describes a function that returns control normally with no useful value. never describes one that never returns normally, because it throws or loops forever.",
        "?? supplies a fallback only when the left side is null or undefined. || falls back on any falsy value, so it discards valid 0, \"\", and false.",
      ],
      code: mentalModelCode,
      memoryHook: "any trusts, unknown verifies; void returns, never doesn't; ?? guards null only.",
      hints: [],
    },
    {
      id: "worked-example",
      kind: "choice",
      stage: "worked-example",
      eyebrow: "Predict before reading",
      title: "What does count ?? 5 evaluate to?",
      instruction: "count is 0. Choose the result of the ?? expression.",
      code: nullishCode,
      options: [
        { value: "zero", label: "0" },
        { value: "five", label: "5" },
        { value: "undefined", label: "undefined" },
      ],
      correctAnswer: "zero",
      successFeedback:
        "Correct. 0 is neither null nor undefined, so ?? keeps it. Only || would replace it with 5.",
      errorFeedback:
        "?? defaults only on null or undefined. 0 is a valid value, so it is preserved.",
      hints: [
        "Is 0 null or undefined?",
        "?? preserves valid falsy values; || does not.",
      ],
    },
    {
      id: "faded-example",
      kind: "short-answer",
      stage: "faded-example",
      eyebrow: "Faded example",
      title: "Fill both narrowing checks",
      instruction:
        "Enter the two conditions separated by a comma, for example: typeof value === \"string\", typeof value === \"number\".",
      code: fadedExample,
      acceptedAnswers: [
        ['typeof value === "string"', 'typeof value === "number"'],
        ["typeof value === 'string'", "typeof value === 'number'"],
      ],
      successFeedback:
        "Yes. A typeof check narrows the unknown inside that branch so the value is safe to use.",
      errorFeedback:
        "Use typeof to test the runtime type, comparing against the string \"string\" and then \"number\".",
      hints: [
        "typeof value returns a runtime string such as \"string\" or \"number\".",
        "Compare typeof value to each type name with ===.",
      ],
    },
    {
      id: "independent-exercise",
      kind: "code",
      stage: "independent-exercise",
      eyebrow: "Independent exercise",
      title: "Narrow the unknown to a string",
      instruction:
        "value is unknown, so it cannot be returned directly. Add typeof checks so every path returns a string. Do not use any or an assertion.",
      starterCode: independentExercise,
      requiredPatterns: [
        {
          pattern: String.raw`typeof\s+value\s*===\s*["']string["']`,
          message: "Narrow value with a typeof string check.",
        },
      ],
      hints: [
        "unknown forbids returning value as a string until it is narrowed.",
        "Guard with if (typeof value === \"string\") and return inside it.",
        "Return a fallback string from the final path for the other cases.",
      ],
    },
    {
      id: "explain-back",
      kind: "explanation",
      stage: "explain-back",
      eyebrow: "Explain it back",
      title: "Why start an API response as unknown instead of any?",
      instruction: "Explain in your own words. Two precise sentences are enough.",
      criteria: [
        {
          id: "any-unsafe",
          label: "Notes that any disables checking and lets unsafe access through",
          terms: ["any", "disable", "turns off", "no check", "unsafe", "anything"],
        },
        {
          id: "unknown-forces",
          label: "Says unknown forces narrowing or validation before use",
          terms: ["narrow", "narrowing", "check", "validate", "guard", "before"],
        },
        {
          id: "boundary",
          label: "Connects this to untrusted data at the boundary",
          terms: ["api", "response", "boundary", "runtime", "untrusted", "external"],
        },
      ],
      modelAnswer:
        "any disables type-checking, so a malformed API response would be accessed without any compiler protection. unknown keeps the value but forces a narrowing check or validation before use, which is exactly what untrusted boundary data needs.",
      hints: [
        "What does any do to the compiler's checks?",
        "What does unknown require before you can touch the value?",
      ],
    },
    {
      id: "interview-follow-up",
      kind: "explanation",
      stage: "interview-follow-up",
      eyebrow: "Senior interview follow-up",
      title: "Explain void versus never with an example of each",
      instruction:
        "Give one function that returns void and one that returns never, and say how they differ.",
      criteria: [
        {
          id: "void",
          label: "Describes void as returning normally with no useful value",
          terms: ["void", "returns normally", "no value", "no return", "completes"],
        },
        {
          id: "never",
          label: "Describes never as never returning (throws or loops forever)",
          terms: ["never returns", "throw", "throws", "infinite", "loop", "does not return"],
        },
        {
          id: "example",
          label: "Gives a concrete example of each kind",
          terms: ["log", "console", "error", "throw", "while", "fail", "callback"],
        },
      ],
      modelAnswer:
        "A logging function returns void: it runs, returns control to the caller, and yields no useful value. A function that always throws, like one that raises an error or runs an infinite loop, returns never because control never comes back to the caller.",
      hints: [
        "After a void function runs, does the next line execute?",
        "After a function that always throws, does the next line execute?",
      ],
    },
  ],
};
