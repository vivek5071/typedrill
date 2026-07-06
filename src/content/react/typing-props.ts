import type { Lesson } from "../../learning/types";

const badgeProps = `type BadgeProps = {
  label: string;
  tone?: "info" | "warning";
  children?: ReactNode;
};`;

const workedExample = `${badgeProps}

function Badge({ label, tone, children }: BadgeProps) {
  return <span className={tone ?? "info"}>{label}{children}</span>;
}

const a = <Badge label="Beta" />;
const b = <Badge label="Beta" tone="danger" />;
const c = <Badge label="Beta" tone="warning"><em>new</em></Badge>;`;

const fadedExample = `type BadgeProps = {
  label: ______;
  tone?: "info" | ______;
  children?: ReactNode;
};`;

const independentExercise = `import type { ReactNode } from "react";

// Finish BadgeProps: label is required text, tone is optional and only
// "info" or "warning", children is optional renderable content.
type BadgeProps = {
};

export function Badge({ label, tone, children }: BadgeProps) {
  const toneClass = tone === "warning" ? "badge--warning" : "badge--info";
  return (
    <span className={toneClass}>
      {label}
      {children}
    </span>
  );
}

export const usage = (
  <Badge label="Beta" tone="info">
    <em>new</em>
  </Badge>
);`;

export const typingPropsLesson: Lesson = {
  id: "react-typing-props",
  block: "React Block 0 · Components and props",
  title: "Props are the component's contract",
  summary:
    "Type a props object so required, optional, and renderable inputs are enforced at every call site.",
  conceptIds: ["react-props-typing", "optional-props", "react-node-children"],
  steps: [
    {
      id: "pretest",
      kind: "choice",
      stage: "pretest",
      eyebrow: "Guess first",
      title: "Does <Badge /> with no props compile?",
      instruction:
        "We have not covered this yet. Guess from instinct; a wrong guess still sharpens the lesson that follows.",
      code: `type BadgeProps = { label: string };

function Badge({ label }: BadgeProps) {
  return <span>{label}</span>;
}

const usage = <Badge />;`,
      options: [
        { value: "no", label: "No, label is required" },
        { value: "yes", label: "Yes, label becomes undefined" },
        { value: "runtime", label: "It compiles but fails at runtime" },
      ],
      correctAnswer: "no",
      successFeedback:
        "Right. A prop without ? is required, and TypeScript rejects the call site that omits it.",
      errorFeedback:
        "The answer is no. Props without ? are required, so the compiler rejects <Badge /> before it can ever run.",
      hints: [],
    },
    {
      id: "mental-model",
      kind: "reading",
      stage: "mental-model",
      eyebrow: "Mental model",
      title: "The props type is the component's public API",
      instruction:
        "Read this once. Then move on without trying to memorize the wording.",
      body: [
        "A component's props type is a contract that every call site must satisfy. Required props must be passed, optional props are marked with ?, and unions restrict values to what the component actually handles.",
        "children is not special syntax — it is a prop like any other, typed ReactNode so it accepts elements, strings, numbers, or nothing.",
      ],
      code: badgeProps,
      memoryHook: "Props type = contract every call site signs.",
      hints: [],
    },
    {
      id: "worked-example",
      kind: "choice",
      stage: "worked-example",
      eyebrow: "Predict before reading",
      title: "Which usage fails to compile?",
      instruction:
        "Check each JSX call site against the BadgeProps contract before choosing.",
      code: workedExample,
      options: [
        { value: "a", label: "a — label only" },
        { value: "b", label: 'b — tone="danger"' },
        { value: "c", label: "c — tone plus children" },
      ],
      correctAnswer: "b",
      successFeedback:
        'Correct. "danger" is not in the tone union, so b is rejected. a omits only optional props, and c satisfies everything.',
      errorFeedback:
        'Compare each value with the union. tone only accepts "info" | "warning", so "danger" cannot compile.',
      hints: [
        "Optional props may be omitted freely.",
        "A union prop only accepts its listed literals.",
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
        ["string", '"warning"'],
        ["string", "warning"],
      ],
      successFeedback:
        "Yes. label is required text, and the tone union lists each allowed literal.",
      errorFeedback:
        "The first blank is the type of user-facing text. The second completes the two-literal union.",
      hints: [
        "label holds text.",
        'The component supports exactly "info" and "warning".',
      ],
    },
    {
      id: "independent-exercise",
      kind: "code",
      stage: "independent-exercise",
      eyebrow: "Independent exercise",
      title: "Write the props contract",
      instruction:
        "Fill in BadgeProps so the component body and the usage below both type-check. Do not use any.",
      language: "react",
      starterCode: independentExercise,
      requiredPatterns: [
        {
          pattern: String.raw`label\s*:\s*string`,
          message: "label must be a required string.",
        },
        {
          pattern: String.raw`tone\?\s*:\s*["']info["']\s*\|\s*["']warning["']`,
          message: 'tone must be optional and limited to "info" | "warning".',
        },
        {
          pattern: String.raw`children\?\s*:\s*ReactNode`,
          message: "children must be optional ReactNode.",
        },
      ],
      hints: [
        "The destructuring in Badge names every prop the type needs.",
        "Mark props the usage could omit with ?.",
        "The import at the top tells you the type for children.",
      ],
    },
    {
      id: "explain-back",
      kind: "explanation",
      stage: "explain-back",
      eyebrow: "Explain it back",
      title: "Why type props instead of accepting an object?",
      instruction:
        "Explain in your own words. Two precise sentences are enough.",
      criteria: [
        {
          id: "contract",
          label: "Describes props as a contract or API for call sites",
          terms: ["contract", "api", "call site", "caller", "usage"],
        },
        {
          id: "compile-time",
          label: "Mentions that violations fail at compile time",
          terms: ["compile", "compiler", "type error", "before runtime", "rejected"],
        },
        {
          id: "optional",
          label: "Explains what ? changes for the caller",
          terms: ["optional", "omit", "required", "?"],
        },
      ],
      modelAnswer:
        "The props type is a contract every call site must satisfy, so passing a missing, misspelled, or wrongly-typed prop fails at compile time instead of at runtime. Marking a prop with ? tells callers it may be omitted while everything else stays required.",
      hints: [
        "Who benefits when a component's props are typed — the author or the callers?",
        "What happens to a call site that omits a required prop?",
      ],
    },
    {
      id: "interview-follow-up",
      kind: "explanation",
      stage: "interview-follow-up",
      eyebrow: "Senior interview follow-up",
      title: "Why do many teams avoid React.FC?",
      instruction:
        "Compare React.FC with a plain function whose props parameter is typed.",
      criteria: [
        {
          id: "explicit",
          label: "Prefers the plain typed parameter for explicitness",
          terms: ["plain", "explicit", "parameter", "annotate", "simpler"],
        },
        {
          id: "children",
          label: "Mentions the implicit children history",
          terms: ["children", "implicit", "implied"],
        },
        {
          id: "generics",
          label: "Notes that generic components fit poorly with React.FC",
          terms: ["generic", "type parameter", "awkward", "cannot"],
        },
      ],
      modelAnswer:
        "React.FC historically added an implicit children prop whether or not the component accepted children, and it makes generic components awkward because the type parameter has nowhere natural to go. A plain function with an explicitly typed props parameter says exactly what the component accepts and works with generics.",
      hints: [
        "What did React.FC add to every component's props in older versions?",
        "Try writing a generic component as React.FC and see where T goes.",
      ],
    },
  ],
};
