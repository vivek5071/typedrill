import { describe, expect, it } from "vitest";
import { check } from "../../workers/checkCode";
import { evaluateCodePatterns } from "../../learning/evaluator";
import type { CodeStep } from "../../learning/types";
import { reactTrack } from "./index";

// AGENTS.md requires every code step's starter to error and its intended
// solution to type-check clean against the exact grading options. This test
// runs both through the real react-mode compiler.
const solutions: Record<string, string> = {
  "react-typing-props": `import type { ReactNode } from "react";

type BadgeProps = {
  label: string;
  tone?: "info" | "warning";
  children?: ReactNode;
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
);`,

  "react-usestate": `import { useState } from "react";

type User = { id: number; name: string };

export function Profile() {
  const [user, setUser] = useState<User | null>(null);

  return (
    <div>
      <button onClick={() => setUser({ id: 1, name: "Asha" })}>Load</button>
      <p>{user ? user.name : "No user yet"}</p>
    </div>
  );
}`,

  "react-event-types": `import { useState, type ChangeEvent } from "react";

export function SearchBox() {
  const [query, setQuery] = useState("");

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    setQuery(event.target.value);
  }

  return <input value={query} onChange={handleChange} />;
}`,

  "react-refs": `import { useRef } from "react";

export function AutoFocusInput() {
  const inputRef = useRef<HTMLInputElement>(null);

  function focusInput() {
    inputRef.current?.focus();
  }

  return (
    <div>
      <input ref={inputRef} />
      <button onClick={focusInput}>Focus</button>
    </div>
  );
}`,

  "react-reducer-actions": `import { useReducer } from "react";

type CounterState = { count: number };

type CounterAction =
  | { type: "increment" }
  | { type: "reset" }
  | { type: "set"; value: number };

function reducer(state: CounterState, action: CounterAction): CounterState {
  switch (action.type) {
    case "increment":
      return { count: state.count + 1 };
    case "reset":
      return { count: 0 };
    case "set":
      return { count: action.value };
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
}`,

  "react-generic-components": `import type { ReactNode } from "react";

type ListProps<T> = {
  items: T[];
  renderItem: (item: T) => ReactNode;
};

export function List<T>({ items, renderItem }: ListProps<T>) {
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
);`,
};

const codeSteps = reactTrack.lessons.map((lesson) => {
  const step = lesson.steps.find((s): s is CodeStep => s.kind === "code");
  if (!step) throw new Error(`Lesson ${lesson.id} has no code step`);
  return { lessonId: lesson.id, step };
});

describe("react track code steps", () => {
  it("covers every lesson with a solution", () => {
    expect(Object.keys(solutions).sort()).toEqual(
      codeSteps.map(({ lessonId }) => lessonId).sort(),
    );
  });

  it.each(codeSteps)(
    "$lessonId: grades in react mode",
    ({ step }) => {
      expect(step.language).toBe("react");
    },
  );

  // The first react-mode check parses the bundled lib + React type text,
  // which can take several seconds on a loaded machine.
  it.each(codeSteps)(
    "$lessonId: starter does not type-check",
    ({ step }) => {
      const diagnostics = check(step.starterCode, "react");
      expect(diagnostics.length).toBeGreaterThan(0);
    },
    30000,
  );

  it.each(codeSteps)(
    "$lessonId: solution type-checks clean",
    ({ lessonId }) => {
      expect(check(solutions[lessonId]!, "react")).toEqual([]);
    },
    30000,
  );

  it.each(codeSteps)(
    "$lessonId: solution satisfies every required pattern",
    ({ lessonId, step }) => {
      const failed = evaluateCodePatterns(
        solutions[lessonId]!,
        step.requiredPatterns,
      ).filter((result) => !result.passed);
      expect(failed).toEqual([]);
    },
  );
});
