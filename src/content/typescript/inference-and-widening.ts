import type { Lesson } from "../../learning/types";

const wideningExample = `const age = 30;        // type: 30  (literal)
let score = 30;        // type: number (widened)

const role = "admin";  // type: "admin" (literal)
let status = "loading";// type: string (widened)`;

const objectExample = `const user = { role: "admin" };
// user.role is string, not "admin".
// const locks the binding, not the property.

const pinned = { role: "admin" } as const;
// pinned.role is "admin" and is readonly.`;

const fadedExample = `// Make TypeScript keep the literal members and reject .push.
const states = ["loading", "success"] ______;

type State = (typeof states)______;
// State should be "loading" | "success"`;

const independentExercise = `// grant only accepts the exact literals "admin" | "editor".
// ROLES[0] is currently widened to string, so this call is rejected.
// Fix the declaration so the call type-checks. Do not change grant.

const ROLES = ["admin", "editor"];

function grant(role: "admin" | "editor"): boolean {
  return role === "admin";
}

const ok = grant(ROLES[0]);`;

export const inferenceAndWideningLesson: Lesson = {
  id: "inference-and-widening",
  block: "Block 0 · Inference and literal types",
  title: "Let inference work, then pin it with as const",
  summary:
    "Predict what TypeScript infers, why let widens, and how as const locks literals.",
  conceptIds: [
    "type-inference",
    "literal-widening",
    "as-const",
    "typeof-indexed-access",
  ],
  steps: [
    {
      id: "pretest",
      kind: "choice",
      stage: "pretest",
      eyebrow: "Guess first",
      title: 'Which binding keeps the exact type "GET"?',
      instruction:
        "We have not covered this yet. Guess from instinct; a wrong guess still sharpens the lesson that follows.",
      code: 'const a = "GET";\nlet b = "GET";',
      options: [
        { value: "const", label: "a (declared with const)" },
        { value: "let", label: "b (declared with let)" },
        { value: "both", label: 'Both keep "GET"' },
      ],
      correctAnswer: "const",
      successFeedback:
        'Good instinct. A const primitive keeps the literal "GET". The next steps show why.',
      errorFeedback:
        'Fair guess. The answer is a: const keeps the literal "GET", while let widens to string. The lesson shows why.',
      hints: [],
    },
    {
      id: "mental-model",
      kind: "reading",
      stage: "mental-model",
      eyebrow: "Mental model",
      title: "const keeps the literal, let widens it",
      instruction:
        "Read once for the rule. You will apply it, not recite it.",
      body: [
        "A reassignable binding (let) is widened to the general type, because a later assignment could store any value of that type. A const primitive keeps the exact literal it was given.",
        "Objects are different: const stops you from rebinding the variable, but the properties stay mutable, so their types widen. as const pins every literal and makes the value deeply readonly.",
      ],
      code: wideningExample,
      memoryHook: "let widens, const literals, as const pins and freezes the types.",
      hints: [],
    },
    {
      id: "worked-example",
      kind: "choice",
      stage: "worked-example",
      eyebrow: "Predict before reading",
      title: "What type does TypeScript infer for user.role?",
      instruction:
        "user is declared with const, without as const. Choose the inferred type of the role property.",
      code: objectExample,
      options: [
        { value: "literal", label: '"admin"' },
        { value: "string", label: "string" },
        { value: "readonly", label: 'readonly "admin"' },
      ],
      correctAnswer: "string",
      successFeedback:
        "Correct. const only locks the binding; user.role is still mutable, so its type widens to string. pinned.role keeps \"admin\" because of as const.",
      errorFeedback:
        "const protects the variable, not the property. user.role stays mutable, so it widens to string; only the as const version keeps \"admin\".",
      hints: [
        "Could you still assign a different string to user.role later?",
        "Compare user.role with pinned.role: what does as const change?",
      ],
    },
    {
      id: "faded-example",
      kind: "short-answer",
      stage: "faded-example",
      eyebrow: "Faded example",
      title: "Pin the array, then index its element type",
      instruction:
        "Enter the two missing pieces separated by a comma, for example: as const, [number].",
      code: fadedExample,
      acceptedAnswers: [
        ["as const", "[number]"],
        ["as const", "[ number ]"],
      ],
      successFeedback:
        "Yes. as const makes a readonly tuple, and indexing it with [number] produces the union of its element literals.",
      errorFeedback:
        "First blank pins the literals; second blank indexes the tuple with the number type to get the element union.",
      hints: [
        "What suffix keeps the array members as literals and readonly?",
        "Indexing a tuple type with the number type yields the union of its elements.",
      ],
    },
    {
      id: "independent-exercise",
      kind: "code",
      stage: "independent-exercise",
      eyebrow: "Independent exercise",
      title: "Make the literal call type-check",
      instruction:
        "grant only accepts the exact literals. Adjust ROLES so ROLES[0] keeps its literal type. Do not use any or a type assertion on the call.",
      starterCode: independentExercise,
      requiredPatterns: [
        {
          pattern: String.raw`\]\s*as\s+const`,
          message: "Append as const to the ROLES array.",
        },
      ],
      hints: [
        "ROLES is currently string[], so ROLES[0] is string.",
        "Make ROLES a readonly tuple of literals.",
        "Append as const to the array literal.",
      ],
    },
    {
      id: "explain-back",
      kind: "explanation",
      stage: "explain-back",
      eyebrow: "Explain it back",
      title: "Why does const not stop an object property from widening?",
      instruction:
        "Explain in your own words. Two precise sentences are enough.",
      criteria: [
        {
          id: "binding",
          label: "Says const only protects the variable binding",
          terms: ["binding", "rebind", "reassign", "variable", "reference"],
        },
        {
          id: "mutable-prop",
          label: "Notes the property stays mutable so its type widens",
          terms: ["mutable", "property", "widen", "widened", "still change"],
        },
        {
          id: "as-const",
          label: "Mentions as const as the fix that pins and freezes the types",
          terms: ["as const", "readonly", "literal", "pin"],
        },
      ],
      modelAnswer:
        "const only prevents rebinding the variable; the object's properties remain mutable, so their types widen to the general type. as const makes the properties readonly and keeps each literal.",
      hints: [
        "What exactly does const protect: the variable, or the properties?",
        "What changes when you add as const?",
      ],
    },
    {
      id: "interview-follow-up",
      kind: "explanation",
      stage: "interview-follow-up",
      eyebrow: "Senior interview follow-up",
      title: "Where would you reach for as const in a real codebase?",
      instruction:
        "Give a concrete frontend example and why widening would hurt there.",
      criteria: [
        {
          id: "literal-union",
          label: "Connects as const to deriving a literal union from a value",
          terms: ["union", "literal", "typeof", "derive", "source of truth"],
        },
        {
          id: "use-case",
          label: "Names a real use such as action types, config, or route keys",
          terms: ["action", "config", "route", "status", "reducer", "constant", "tuple"],
        },
        {
          id: "safety",
          label: "Explains the safety widening would lose",
          terms: ["readonly", "exact", "narrow", "mismatch", "string", "mutate"],
        },
      ],
      modelAnswer:
        "A list of action types or status constants declared as const lets you derive a literal union with typeof rather than maintaining a separate union. Without it the values widen to string, the union becomes string, and the compiler can no longer catch a typo'd status or an accidental mutation.",
      hints: [
        "Think about a single source of truth for a set of allowed strings.",
        "What does typeof give you when the value is as const versus widened?",
      ],
    },
  ],
};
