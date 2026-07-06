import type { Lesson } from "../../learning/types";

const genericList = `type ListProps<T> = {
  items: T[];
  renderItem: (item: T) => ReactNode;
};

function List<T>({ items, renderItem }: ListProps<T>) {
  return <ul>{items.map((item, i) => <li key={i}>{renderItem(item)}</li>)}</ul>;
}`;

const workedExample = `${genericList}

const usage = (
  <List items={[1, 2, 3]} renderItem={(n) => <b>{n.toFixed(1)}</b>} />
);`;

const fadedExample = `type ListProps<______> = {
  items: T[];
  renderItem: (item: ______) => ReactNode;
};`;

const independentExercise = `import type { ReactNode } from "react";

// Make List generic so items and renderItem agree on one element type
// and the usage below type-checks. No any, no assertions.
type ListProps = {
  items: unknown[];
  renderItem: (item: unknown) => ReactNode;
};

export function List({ items, renderItem }: ListProps) {
  return (
    <ul>
      {items.map((item, index) => (
        <li key={index}>{renderItem(item)}</li>
      ))}
    </ul>
  );
}

export const usage = (
  <List
    items={[{ id: 1, name: "Asha" }]}
    renderItem={(user) => <strong>{user.name}</strong>}
  />
);`;

export const genericComponentsLesson: Lesson = {
  id: "react-generic-components",
  block: "React Block 2 · State machines",
  title: "Generic components link props together",
  summary:
    "Use a type parameter so a list's items and its render callback agree on one element type.",
  conceptIds: ["generic-components", "type-parameter-inference", "render-props"],
  steps: [
    {
      id: "pretest",
      kind: "choice",
      stage: "pretest",
      eyebrow: "Guess first",
      title: "Does user.name compile here?",
      instruction:
        "We have not covered this yet. Guess from instinct; a wrong guess still sharpens the lesson that follows.",
      code: `type ListProps = {
  items: unknown[];
  renderItem: (item: unknown) => ReactNode;
};

<List items={[{ name: "Asha" }]} renderItem={(user) => user.name} />`,
      options: [
        { value: "no", label: "No, user is unknown" },
        { value: "yes", label: "Yes, the type flows from items" },
        { value: "any", label: "Yes, unknown behaves like any" },
      ],
      correctAnswer: "no",
      successFeedback:
        "Right. unknown blocks every property access, and nothing connects the items type to the callback's parameter.",
      errorFeedback:
        "The answer is no. unknown is the safe opposite of any — nothing can be read from it — and this props type gives items and renderItem no shared type to agree on.",
      hints: [],
    },
    {
      id: "mental-model",
      kind: "reading",
      stage: "mental-model",
      eyebrow: "Mental model",
      title: "The type parameter is the thread between props",
      instruction:
        "Read this once. Then move on without trying to memorize the wording.",
      body: [
        "When two props must agree on a type — an array and the callback that consumes its elements — a type parameter is the thread that ties them: items: T[] and renderItem: (item: T) => ReactNode.",
        "Callers never write T. TypeScript infers it from the items value at each call site, then checks renderItem against that same T.",
      ],
      code: genericList,
      memoryHook: "One T, two props, inferred at the call site.",
      hints: [],
    },
    {
      id: "worked-example",
      kind: "choice",
      stage: "worked-example",
      eyebrow: "Predict before reading",
      title: "What is the type of n in the render callback?",
      instruction:
        "Work out what T becomes at this call site, then apply it to renderItem.",
      code: workedExample,
      options: [
        { value: "number", label: "number, inferred from items" },
        { value: "unknown", label: "unknown, until annotated" },
        { value: "reactnode", label: "ReactNode, from the return type" },
      ],
      correctAnswer: "number",
      successFeedback:
        "Correct. items={[1, 2, 3]} fixes T to number, so n is a number and n.toFixed(1) checks.",
      errorFeedback:
        "T is inferred from the items array first; renderItem is then checked against that same T.",
      hints: [
        "Which prop does TypeScript inspect to pick T?",
        "Once T is number, what is (item: T) => ReactNode?",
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
      acceptedAnswers: [["t", "t"]],
      successFeedback:
        "Yes. Declare the parameter once on the type, then use it wherever the props must agree.",
      errorFeedback:
        "The first blank declares the type parameter; the second uses it as the callback's parameter type.",
      hints: [
        "The conventional single-letter name for a type parameter.",
        "Both blanks are the same identifier.",
      ],
    },
    {
      id: "independent-exercise",
      kind: "code",
      stage: "independent-exercise",
      eyebrow: "Independent exercise",
      title: "Make the list generic",
      instruction:
        "Introduce a type parameter on ListProps and List so the usage compiles with user fully typed. No any, no assertions.",
      language: "react",
      starterCode: independentExercise,
      requiredPatterns: [
        {
          pattern: String.raw`ListProps<\s*T\s*>`,
          message: "Declare the type parameter on ListProps.",
        },
        {
          pattern: String.raw`function\s+List\s*<\s*T\s*>`,
          message: "Make the List function generic as well.",
        },
        {
          pattern: String.raw`items\s*:\s*T\[\]`,
          message: "Type items as T[].",
        },
        {
          pattern: String.raw`\(\s*item\s*:\s*T\s*\)`,
          message: "The renderItem callback must take an item of type T.",
        },
      ],
      hints: [
        "Add <T> in two places: the props type and the function.",
        "Replace both unknowns with the same T.",
        "The usage needs no change once the component is generic.",
      ],
    },
    {
      id: "explain-back",
      kind: "explanation",
      stage: "explain-back",
      eyebrow: "Explain it back",
      title: "How does T get its value if callers never write it?",
      instruction:
        "Explain in your own words. Two precise sentences are enough.",
      criteria: [
        {
          id: "inference",
          label: "Names inference at the call site",
          terms: ["infer", "inferred", "call site", "usage"],
        },
        {
          id: "source",
          label: "Identifies items as the source of T",
          terms: ["items", "array", "argument", "from"],
        },
        {
          id: "checked",
          label: "Explains renderItem being checked against the same T",
          terms: ["renderitem", "callback", "same", "checked", "agree"],
        },
      ],
      modelAnswer:
        "TypeScript infers T from the value passed to items at each call site, so an array of users makes T that user shape. The renderItem callback is then checked against the same T, which is what forces the two props to agree without the caller writing any type at all.",
      hints: [
        "Which prop carries concrete values the compiler can look at?",
        "What happens to renderItem once T is fixed?",
      ],
    },
    {
      id: "interview-follow-up",
      kind: "explanation",
      stage: "interview-follow-up",
      eyebrow: "Senior interview follow-up",
      title: "Why is unknown[] not good enough here — and why not any[]?",
      instruction:
        "Compare all three options: unknown, any, and the generic.",
      criteria: [
        {
          id: "unknown-blocks",
          label: "Explains unknown blocking property access",
          terms: ["unknown", "block", "cannot", "access", "narrow"],
        },
        {
          id: "any-unsafe",
          label: "Explains any disabling checking",
          terms: ["any", "unchecked", "disable", "unsafe", "silently"],
        },
        {
          id: "generic-link",
          label: "Presents the generic as preserving the relationship",
          terms: ["generic", "relationship", "link", "agree", "preserve", "connect"],
        },
      ],
      modelAnswer:
        "unknown is safe but unusable — the callback cannot read a single property without narrowing, so the component fights every caller. any compiles everything and checks nothing, silently allowing a renderItem that mismatches the items. The generic keeps both safety and ergonomics because it preserves the relationship between the two props: whatever type items has, renderItem must accept.",
      hints: [
        "What can you do with a value of type unknown?",
        "What mistake would any[] let a caller make?",
      ],
    },
  ],
};
