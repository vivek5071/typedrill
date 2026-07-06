import type { DrillItem } from "../../learning/types";

// Deliberately interleaved across Blocks 0-2. The skill being trained is
// choosing the right tool, so consecutive items mix concepts and the wrong
// options are plausible neighbours, not throwaways.
export const mixedDrills: DrillItem[] = [
  {
    id: "untrusted-api",
    conceptId: "safe-values-and-narrowing",
    prompt:
      "An API returns a value whose shape you cannot trust. How should you type it at the boundary?",
    options: [
      { value: "unknown", label: "unknown" },
      { value: "any", label: "any" },
      { value: "object", label: "object" },
      { value: "string", label: "string" },
    ],
    correctAnswer: "unknown",
    rationale:
      "unknown keeps the value but forces a check before use. any would switch off type-checking; object and string assume a shape you have not verified.",
  },
  {
    id: "fixed-status-set",
    conceptId: "inference-and-widening",
    prompt:
      "You declare an array of allowed status strings and want a literal union derived from it, with no widening to string. What do you reach for?",
    code: 'const STATUSES = ["idle", "loading", "done"];',
    options: [
      { value: "as-const", label: "Append as const" },
      { value: "annotate-string", label: "Annotate as string[]" },
      { value: "let", label: "Use let instead of const" },
      { value: "cast", label: "Cast each element with as" },
    ],
    correctAnswer: "as-const",
    rationale:
      "as const makes a readonly tuple of literals, so (typeof STATUSES)[number] is the union. The others widen the elements back to string.",
  },
  {
    id: "string-only-method",
    conceptId: "safe-values-and-narrowing",
    prompt:
      "A value typed string | number must have a string-only method called on it. What comes first?",
    options: [
      { value: "typeof", label: "Narrow with typeof" },
      { value: "as", label: "Assert with as string" },
      { value: "any", label: "Widen to any" },
      { value: "optional", label: "Use optional chaining" },
    ],
    correctAnswer: "typeof",
    rationale:
      "typeof narrows the union so the method is safe and checked. as silences the compiler without proving anything; any removes safety; optional chaining does not change the type.",
  },
  {
    id: "preserve-zero",
    conceptId: "safe-values-and-narrowing",
    prompt:
      "You want a fallback only when a value is null or undefined, keeping a valid 0 or empty string. Which operator?",
    options: [
      { value: "nullish", label: "??" },
      { value: "or", label: "||" },
      { value: "and", label: "&&" },
      { value: "optional", label: "?." },
    ],
    correctAnswer: "nullish",
    rationale:
      "?? defaults only on null or undefined. || would also replace 0 and the empty string, which are valid here.",
  },
  {
    id: "forgot-variant",
    conceptId: "discriminated-ui-states",
    prompt:
      "You want a compile error if a new union variant is added and a switch forgets to handle it. Which technique?",
    options: [
      { value: "never", label: "An exhaustiveness check with never" },
      { value: "default-string", label: "A default case returning a string" },
      { value: "ifelse", label: "An if-else chain" },
      { value: "any", label: "Cast the value to any" },
    ],
    correctAnswer: "never",
    rationale:
      "Passing the remaining value to a never parameter fails to compile when a variant is unhandled. A default case or if-else silently swallows the missed variant.",
  },
  {
    id: "impossible-states",
    conceptId: "discriminated-ui-states",
    prompt:
      "You model a request that is loading, or has data, or has an error, and want impossible combinations rejected. How do you model it?",
    options: [
      { value: "discriminated", label: "A discriminated union" },
      { value: "optional", label: "One object with optional fields" },
      { value: "booleans", label: "Separate boolean flags" },
      { value: "any", label: "A field typed any" },
    ],
    correctAnswer: "discriminated",
    rationale:
      "A discriminated union makes each variant carry exactly its valid fields. Optional fields and separate booleans both allow contradictory states such as loading with data.",
  },
  {
    id: "always-throws",
    conceptId: "safe-values-and-narrowing",
    prompt:
      "A function never returns normally because it always throws. What is its return type?",
    options: [
      { value: "never", label: "never" },
      { value: "void", label: "void" },
      { value: "undefined", label: "undefined" },
      { value: "unknown", label: "unknown" },
    ],
    correctAnswer: "never",
    rationale:
      "never means control never returns to the caller. void describes a function that does return, just with no useful value.",
  },
  {
    id: "narrow-array",
    conceptId: "safe-values-and-narrowing",
    prompt:
      "You have an unknown that might be an array. Which check narrows it to an array at runtime?",
    options: [
      { value: "isarray", label: "Array.isArray(value)" },
      { value: "typeof", label: 'typeof value === "array"' },
      { value: "length", label: "value.length > 0" },
      { value: "keyof", label: "keyof value" },
    ],
    correctAnswer: "isarray",
    rationale:
      'Array.isArray narrows unknown to an array. typeof never returns "array" (it returns "object"), and reading .length on unknown is itself rejected.',
  },
];
