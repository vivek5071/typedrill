import { describe, expect, it } from "vitest";
import { check } from "./checkCode";

// First react-mode compile parses bundled lib text; allow for loaded machines.
const COMPILE_TIMEOUT = 30000;

describe("check — react mode", () => {
  it("accepts a typed component using hooks, JSX, and DOM events", () => {
    const code = `
import { useState, type ChangeEvent } from "react";

type CounterProps = { initial: number; label: string };

export function Counter({ initial, label }: CounterProps) {
  const [count, setCount] = useState(initial);
  const [name, setName] = useState("");

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    setName(event.target.value);
  }

  return (
    <div>
      <input value={name} onChange={handleChange} />
      <button onClick={() => setCount(count + 1)}>
        {label}: {count}
      </button>
    </div>
  );
}
`;
    expect(check(code, "react")).toEqual([]);
  }, COMPILE_TIMEOUT);

  it("reports a type error when state is misused", () => {
    const code = `
import { useState } from "react";

export function Broken() {
  const [count, setCount] = useState(0);
  setCount("not a number");
  return <p>{count}</p>;
}
`;
    const diagnostics = check(code, "react");
    expect(diagnostics.length).toBeGreaterThan(0);
    expect(diagnostics[0]?.category).toBe("error");
  }, COMPILE_TIMEOUT);

  it("reports unknown props on intrinsic elements", () => {
    const diagnostics = check(
      `export function Bad() { return <div nope="x" />; }`,
      "react",
    );
    expect(diagnostics.length).toBeGreaterThan(0);
  }, COMPILE_TIMEOUT);
});

describe("check — typescript mode", () => {
  it("still accepts type-level code with no lib access", () => {
    expect(check(`const value: number = 1;`)).toEqual([]);
  }, COMPILE_TIMEOUT);

  it("still rejects lib globals under the noLib constraint", () => {
    const diagnostics = check(`console.log("hello");`);
    expect(diagnostics.length).toBeGreaterThan(0);
  }, COMPILE_TIMEOUT);

  it("still rejects runtime methods on arrays and strings", () => {
    const diagnostics = check(
      `const a = [1, 2];\nconst n = a.length;\nconst u = "x".toUpperCase();`,
    );
    const messages = diagnostics.map((diagnostic) => diagnostic.message);
    expect(messages).toEqual([
      expect.stringContaining("'length' does not exist"),
      expect.stringContaining("'toUpperCase' does not exist"),
    ]);
  }, COMPILE_TIMEOUT);

  // Without a global Array/ReadonlyArray the compiler could not give an array
  // literal a usable type, so indexing one reported "expression of type '0'
  // can't be used to index type '{}'" — unactionable for a learner whose task
  // is to add `as const`. The diagnostic must name the assignability failure.
  it("reports the assignability error when indexing a widened array", () => {
    const diagnostics = check(
      `const ROLES = ["admin", "editor"];
function grant(role: "admin" | "editor"): boolean {
  return role === "admin";
}
const ok = grant(ROLES[0]);`,
    );

    expect(diagnostics).toHaveLength(1);
    expect(diagnostics[0]?.message).toBe(
      `Argument of type 'string' is not assignable to parameter of type '"admin" | "editor"'.`,
    );
  }, COMPILE_TIMEOUT);

  it("accepts the same call once the array is pinned with as const", () => {
    expect(
      check(
        `const ROLES = ["admin", "editor"] as const;
function grant(role: "admin" | "editor"): boolean {
  return role === "admin";
}
const ok = grant(ROLES[0]);`,
      ),
    ).toEqual([]);
  }, COMPILE_TIMEOUT);
});
