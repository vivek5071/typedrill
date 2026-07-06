import type { Lesson } from "../../learning/types";

const eventTypesOverview = `import type { ChangeEvent, FormEvent, MouseEvent } from "react";

onChange={(event: ChangeEvent<HTMLInputElement>) => ...}  // event.target.value: string
onSubmit={(event: FormEvent<HTMLFormElement>) => ...}     // event.preventDefault()
onClick={(event: MouseEvent<HTMLButtonElement>) => ...}   // event.currentTarget: button`;

const workedExample = `function handleChange(event: ChangeEvent<HTMLSelectElement>) {
  console.log(event.target.value);
}

<select onChange={handleChange}>...</select>`;

const fadedExample = `function handleSubmit(event: ______<______>) {
  event.preventDefault();
}

<form onSubmit={handleSubmit}>...</form>`;

const independentExercise = `import { useState } from "react";

export function SearchBox() {
  const [query, setQuery] = useState("");

  // Type the event parameter so event.target.value is a string.
  // No implicit any, no assertions.
  function handleChange(event) {
    setQuery(event.target.value);
  }

  return <input value={query} onChange={handleChange} />;
}`;

export const typingEventsLesson: Lesson = {
  id: "react-event-types",
  block: "React Block 1 · Events and DOM",
  title: "Event types carry the element that fired them",
  summary:
    "Type extracted event handlers with React's event generics so target and value are checked.",
  conceptIds: ["react-event-types", "change-event", "contextual-inference"],
  steps: [
    {
      id: "pretest",
      kind: "choice",
      stage: "pretest",
      eyebrow: "Guess first",
      title: "Does this extracted handler compile under strict mode?",
      instruction:
        "We have not covered this yet. Guess from instinct; a wrong guess still sharpens the lesson that follows.",
      code: `function handleChange(event) {
  setQuery(event.target.value);
}

<input onChange={handleChange} />`,
      options: [
        { value: "no", label: "No, event is an implicit any" },
        { value: "yes", label: "Yes, the type flows from onChange" },
        { value: "dom", label: "Yes, event defaults to Event" },
      ],
      correctAnswer: "no",
      successFeedback:
        "Right. A declared function gets no contextual type from where it is later used, so strict mode flags event as an implicit any.",
      errorFeedback:
        "The answer is no. Types flow into inline arrow functions from the prop, but a separately declared function must annotate its own parameters.",
      hints: [],
    },
    {
      id: "mental-model",
      kind: "reading",
      stage: "mental-model",
      eyebrow: "Mental model",
      title: "Pick the event kind, then the element that fired it",
      instruction:
        "Read this once. Then move on without trying to memorize the wording.",
      body: [
        "React wraps native events in typed synthetic events. Each handler type has two parts: the event kind (ChangeEvent, FormEvent, MouseEvent) and a generic for the element that fired it.",
        "The generic is what types event.target — ChangeEvent<HTMLInputElement> is why event.target.value is a string instead of a property error.",
      ],
      code: eventTypesOverview,
      memoryHook: "Event kind + firing element = fully typed handler.",
      hints: [],
    },
    {
      id: "worked-example",
      kind: "choice",
      stage: "worked-example",
      eyebrow: "Predict before reading",
      title: "What is the type of event.target here?",
      instruction:
        "Look at the generic argument, not the JSX, to answer.",
      code: workedExample,
      options: [
        { value: "select", label: "HTMLSelectElement" },
        { value: "eventtarget", label: "EventTarget" },
        { value: "element", label: "HTMLElement" },
      ],
      correctAnswer: "select",
      successFeedback:
        "Correct. The generic argument types the target, so value, options, and selectedIndex are all available and checked.",
      errorFeedback:
        "The generic argument on ChangeEvent decides the target type. That is the whole reason the generic exists.",
      hints: [
        "The angle brackets name the element that fired the event.",
        "Without the generic, target would be a bare EventTarget with no value property.",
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
      acceptedAnswers: [["formevent", "htmlformelement"]],
      successFeedback:
        "Yes. Submission is a FormEvent, and the form element is the thing that fired it.",
      errorFeedback:
        "Name the event kind for a submit, then the element type for a <form>.",
      hints: [
        "The event kind for submitting matches the on-prop name.",
        "DOM element types follow the pattern HTML___Element.",
      ],
    },
    {
      id: "independent-exercise",
      kind: "code",
      stage: "independent-exercise",
      eyebrow: "Independent exercise",
      title: "Type the extracted handler",
      instruction:
        "Annotate the event parameter (importing what you need) so the handler compiles with no implicit any and no assertions.",
      language: "react",
      starterCode: independentExercise,
      requiredPatterns: [
        {
          pattern: String.raw`ChangeEvent<\s*HTMLInputElement\s*>`,
          message:
            "Annotate the parameter as ChangeEvent<HTMLInputElement>.",
        },
      ],
      hints: [
        "The event kind matches the onChange prop.",
        "The generic argument is the element the handler is attached to.",
        "ChangeEvent can be imported from react as a type.",
      ],
    },
    {
      id: "explain-back",
      kind: "explanation",
      stage: "explain-back",
      eyebrow: "Explain it back",
      title: "What does the generic argument on an event type buy you?",
      instruction:
        "Explain in your own words. Two precise sentences are enough.",
      criteria: [
        {
          id: "target",
          label: "Connects the generic to the type of target",
          terms: ["target", "element", "fired"],
        },
        {
          id: "members",
          label: "Mentions element-specific members like value",
          terms: ["value", "member", "property", "properties"],
        },
        {
          id: "no-cast",
          label: "Notes it removes the need for assertions or any",
          terms: ["assertion", "cast", "any", "as ", "without"],
        },
      ],
      modelAnswer:
        "The generic names the element that fired the event, which types event.target so element-specific members like value exist and are checked. Without it the target is a bare EventTarget and reaching value requires an assertion or any.",
      hints: [
        "What is event.target's type without the generic?",
        "Which property does a change handler almost always read?",
      ],
    },
    {
      id: "interview-follow-up",
      kind: "explanation",
      stage: "interview-follow-up",
      eyebrow: "Senior interview follow-up",
      title: "Why does the inline arrow version not need an annotation?",
      instruction:
        "Explain the difference between an inline handler and an extracted one.",
      criteria: [
        {
          id: "contextual",
          label: "Names contextual typing or inference from the prop",
          terms: ["contextual", "context", "flows", "prop", "inferred"],
        },
        {
          id: "declaration",
          label: "Explains that a declared function has no such context",
          terms: ["declared", "separate", "extracted", "own", "no context"],
        },
        {
          id: "tradeoff",
          label: "States the practical rule for when to annotate",
          terms: ["annotate", "inline", "extract", "rule", "explicit"],
        },
      ],
      modelAnswer:
        "An inline arrow written directly on onChange is contextually typed — TypeScript infers the event parameter from the prop's declared handler type. A function declared elsewhere is typed on its own, with no context to borrow from, so extracted handlers must annotate their event parameter explicitly.",
      hints: [
        "Where does TypeScript look to type an inline arrow's parameters?",
        "What does the compiler know about a standalone function declaration?",
      ],
    },
  ],
};
