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
});
