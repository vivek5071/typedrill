# TypeScript Revision Notebook

Date started: 2026-06-21  
Purpose: Preserve the mental models, examples, corrections, and answers from the
TypeDrill Sprint.

## How to Revise

For each section:

1. Read only the mental model.
2. Hide the answer key.
3. Answer the recall questions without running the code.
4. Run or type-check the examples only after answering.
5. Revisit every question answered incorrectly.

---

# Pre-Sprint Foundations

These concepts were explored before the formal sprint began.

## `unknown` versus `any`

### Mental model

- `any` turns off TypeScript's protection for that value.
- `unknown` says, "I do not know this type yet."
- You must narrow an `unknown` value before using type-specific operations.

```ts
function getMessage(value: unknown): string {
  if (typeof value === "string") {
    return value.toUpperCase();
  }

  if (value instanceof Error) {
    return value.message;
  }

  return "Unknown";
}
```

Inside the branches:

```ts
typeof value === "string" // value: string
value instanceof Error    // value: Error
```

### Memory hook

`any` means "trust me."  
`unknown` means "prove it."

## Control-Flow Narrowing

### Mental model

A union or unknown value starts broad. TypeScript follows runtime checks and
removes impossible types inside each branch.

```ts
function summarize(value: string | number | null) {
  if (value === null) {
    // value: null
    return "missing";
  }

  if (typeof value === "string") {
    // value: string
    return value.length;
  }

  // null and string have been eliminated
  // value: number
  return value > 0;
}
```

Keep these separate:

```ts
value      // number
value > 0  // boolean
```

The variable's narrowed type and an expression's result type are different
questions.

## Return-Type Inference

### Mental model

TypeScript examines every reachable `return` expression and combines their types.
The parameter type does not determine the return type.

```ts
function summarize(value: string | number | null) {
  if (value === null) return "missing";      // string
  if (typeof value === "string") return value.length; // number
  return value > 0;                          // boolean
}

// Inferred return type: string | number | boolean
```

### Memory hook

Parameter types describe what enters.  
Return expressions describe what leaves.

## Receiver Type versus Method Result

### Mental model

Calling a method on a value does not mean the method returns the same type.

```ts
const value = 12.5;       // number
const result = value.toFixed(2); // string: "12.50"
```

`toFixed()` is called on a `number`, but produces a formatted `string`.

## Truthiness Narrowing

### Mental model

An `if (value)` check rejects every falsy value, not only missing values.

Common falsy values:

```ts
false
0
-0
0n
""
null
undefined
NaN
```

This code contains a bug:

```ts
function showCount(count: number | undefined) {
  if (count) {
    return `Count: ${count}`;
  }

  return "No count";
}
```

`showCount(0)` returns `"No count"` because `0` is falsy.

Correct version:

```ts
function showCount(count: number | undefined) {
  if (count !== undefined) {
    return `Count: ${count}`;
  }

  return "No count";
}
```

### Memory hook

When `0`, `""`, or `false` are valid data, check specifically for the missing
value instead of using truthiness.

## Nullish Coalescing

### Mental model

`??` uses its fallback only when the left side is `null` or `undefined`.
`||` uses its fallback for every falsy value.

```ts
0 ?? 5  // 0
0 || 5  // 5

"" ?? "Anonymous" // ""
"" || "Anonymous" // "Anonymous"
```

### Memory hook

`??` means missing.  
`||` means falsy.

## Pre-Sprint Recall Questions

1. Why is `unknown` safer than `any`?
2. What type is `value` in each branch?

   ```ts
   function inspect(value: unknown) {
     if (Array.isArray(value)) {
       // A
       return value.length;
     }

     if (typeof value === "string") {
       // B
       return value.length;
     }

     return null;
   }
   ```

3. What is `inspect`'s inferred return type?
4. What is the bug in `if (count)` when `count` is `number | undefined`?
5. What do `0 ?? 5` and `0 || 5` return?

## Pre-Sprint Answer Key

1. `unknown` requires narrowing before type-specific use; `any` disables those
   checks.
2. At A, `value` is an array (`any[]` with the built-in guard). At B, it is
   `string`.
3. `number | null`.
4. It treats valid `0` as absent. Use `count !== undefined`.
5. `0 ?? 5` returns `0`; `0 || 5` returns `5`.

---

# Block 0: What TypeScript Is

Status: Usable

## Mental Model

TypeScript is JavaScript with a static type checker.

It analyzes the program before execution and reports operations that are
inconsistent with the declared or inferred types.

```ts
function greet(name: string) {
  return name.toUpperCase();
}

greet(42);
```

TypeScript reports that `number` is not assignable to `string`.

TypeScript types do not exist at JavaScript runtime. They are erased:

```ts
// TypeScript source
function double(value: number): number {
  return value * 2;
}
```

Conceptually becomes:

```js
// Runtime JavaScript
function double(value) {
  return value * 2;
}
```

TypeScript can warn about unsafe code before execution, but it cannot guarantee
that external runtime data matches a type annotation.

## Type Error versus Runtime Error

### TypeScript error

- Found by static analysis.
- Usually shown in the editor or by `tsc`.
- Happens before the JavaScript program executes.

### JavaScript runtime error

- Happens while the program is executing.
- Depends on the actual runtime values and code path.

Precise interview wording:

> A TypeScript error is found during static analysis before execution. A runtime
> error occurs while JavaScript is executing.

Type-checking and JavaScript emission are separate operations. Some tools can
produce or execute JavaScript even when the TypeScript checker would report an
error.

## Running versus Type-Checking with Bun

```bash
bun app.ts
```

- Executes the program.
- Removes TypeScript syntax so the runtime can process the code.
- Should not be treated as a complete project type check.

```bash
bunx tsc --noEmit
```

- `bunx` finds and runs the package executable.
- `tsc` invokes the TypeScript compiler.
- `--noEmit` prevents JavaScript, source-map, and declaration output.
- Reports type diagnostics without running the program.
- Produces no output when checking succeeds.
- Returns a nonzero exit code when checking fails.

### Memory hook

```text
bun app.ts          -> run values
bunx tsc --noEmit   -> inspect types
```

## Inference versus Annotation

### Inference

TypeScript determines a type from the code:

```ts
let name = "Ada"; // inferred as string
let score = 10;   // inferred as number
```

### Annotation

The developer explicitly states a type:

```ts
let name: string = "Ada";
let score: number = 10;
```

Prefer inference when the type is obvious. Add annotations where the contract is
not obvious, especially function parameters and public APIs.

## Literal Types and Widening

### Mental model

A literal type represents one exact value:

```ts
const age = 30;
// age has type: 30
```

Because a `const` variable cannot be reassigned, TypeScript can safely remember
the exact primitive value.

```ts
let score = 30;
// score has type: number

score = 40; // valid
```

A `let` variable can be reassigned, so TypeScript widens the initial literal
`30` to the broader type `number`.

An annotation can also deliberately widen a constant:

```ts
const age: number = 30;
// age has type: number
```

### Memory hook

```text
const primitive -> exact value is useful -> literal type
let primitive   -> value may change       -> wider type
```

Recall example:

```ts
const role = "admin";    // type: "admin"
let status = "loading";  // type: string
```

`const` prevents reassignment of the variable. It does not automatically make
an entire object deeply immutable:

```ts
const user = { name: "Ada" };
user.name = "Grace"; // allowed
```

For the same reason, mutable object properties are usually widened:

```ts
const user = {
  role: "admin",
};

// user: { role: string }
// user.role: string

user.role = "editor"; // allowed
```

The variable `user` cannot point to a different object, but the existing
object's `role` property can change.

Use a const assertion to preserve nested literal values and make properties
readonly:

```ts
const user = {
  role: "admin",
} as const;

// user: { readonly role: "admin" }
// user.role: "admin"

user.role = "editor"; // TypeScript error
```

`as const` is a TypeScript compile-time constraint. It does not freeze the
object at JavaScript runtime. `Object.freeze()` is the separate JavaScript
operation used for runtime freezing.

### Memory hook

```text
const       -> locks the variable binding
as const    -> preserves literal values and makes properties readonly
```

On an array literal, `as const` creates a readonly tuple:

```ts
const states = ["loading", "success"] as const;

// type: readonly ["loading", "success"]
```

This type remembers:

- Index `0` contains exactly `"loading"`.
- Index `1` contains exactly `"success"`.
- The tuple has exactly two elements.
- The elements cannot be changed, removed, or appended.

```ts
states.push("error"); // error: push is unavailable on a readonly tuple
```

Without `as const`, the type is widened:

```ts
const states = ["loading", "success"];
// type: string[]
```

## Extracting a Value's Type with `typeof`

Use TypeScript's `typeof` in a type position:

```ts
const states = ["loading", "success"] as const;

type States = typeof states;
// readonly ["loading", "success"]
```

To extract a union of all possible element types, index the array type with
`number`:

```ts
type State = (typeof states)[number];
// "loading" | "success"
```

Keep the two results separate:

```ts
type WholeTuple = typeof states;
// readonly ["loading", "success"]

type OneElement = (typeof states)[number];
// "loading" | "success"
```

`[number]` means: "If I access this tuple using any valid numeric index, what
types of values could I receive?"

This pattern is useful when one list should be both the runtime source of truth
and the source of a TypeScript type:

```ts
const states = ["loading", "success", "error"] as const;
type State = (typeof states)[number];

function setState(state: State) {}

setState("success"); // valid
setState("idle");    // TypeScript error
```

### Memory hook

```text
typeof value          -> type of the whole value
(typeof array)[number] -> union of the array's element types
```

## Why Types Cannot Be Logged

TypeScript types are erased before JavaScript runs. `console.log()` only receives
runtime values, so it cannot print a TypeScript type.

```ts
const states = ["loading", "success"] as const;

console.log(states);
// ["loading", "success"] — prints the runtime value

console.log(typeof states);
// "object" — JavaScript's runtime typeof operator
```

This is different from using `typeof` in a type position:

```ts
type States = typeof states;
// readonly ["loading", "success"] — compile-time only
```

Ways to inspect an inferred TypeScript type:

- Hover over the value in VS Code.
- Define a type alias such as `type States = typeof states` and hover over it.
- Run `bunx tsc --noEmit` to see type errors.

### Memory hook

```text
console.log(typeof value) -> JavaScript runtime category
type T = typeof value     -> TypeScript compile-time type
```

## Block 0 Worked Example

```ts
function greet(name: string) {
  return name.toUpperCase();
}

greet(42);
```

Analysis:

1. `name` is annotated as `string`.
2. `42` has type `number`.
3. `number` is not assignable to `string`.
4. `bunx tsc --noEmit` reports a type diagnostic.
5. A tool that runs the code without type-checking may reach the call and throw a
   runtime error because numbers do not have a `toUpperCase()` method.

## Block 0 Recall Questions

1. What does TypeScript add to JavaScript?
2. Do TypeScript type annotations exist at runtime?
3. What is the difference between a type error and a runtime error?
4. What does `bunx tsc --noEmit` do?
5. Does a TypeScript error always guarantee that no JavaScript can be produced?
6. What is the difference between inference and annotation?
7. Why does `const age = 30` infer `30`, while `let score = 30` usually infers
   `number`?
8. Why is `user.role` inferred as `string` in
   `const user = { role: "admin" }`?
9. What changes when `as const` is added to that object?
10. What is the type of `["loading", "success"] as const`, and why is `.push()`
    rejected?
11. How do you extract the whole type of `states`, and how do you extract a
    union of its element types?
12. Given `const roles = ["admin", "editor"] as const`, what is the difference
    between `typeof roles` and `(typeof roles)[number]`?

## Block 0 Answer Key

1. Static type analysis and related tooling.
2. No. Type annotations are erased before JavaScript runs.
3. A type error is found during static analysis; a runtime error occurs during
   JavaScript execution.
4. It runs the TypeScript compiler to check the project and report diagnostics,
   without generating output files or running the program.
5. No. Emission and type-checking are related but separate; the configuration and
   tool determine whether output is produced.
6. Inference lets TypeScript determine the type from context or a value.
   Annotation explicitly states the expected type.
7. `age` cannot be reassigned, so TypeScript preserves the exact literal type
   `30`. `score` can be reassigned, so TypeScript widens it to `number`.
8. `const` prevents reassigning `user`, but its mutable `role` property can
   change, so TypeScript widens `"admin"` to `string`.
9. The property becomes `readonly`, and its type remains the literal `"admin"`.
10. It is `readonly ["loading", "success"]`, a fixed-length readonly tuple.
    `.push()` would mutate its length and contents, so TypeScript rejects it.
11. Use `typeof states` for the whole tuple type and
    `(typeof states)[number]` for `"loading" | "success"`.
12. `typeof roles` is `readonly ["admin", "editor"]`.
    `(typeof roles)[number]` is `"admin" | "editor"`.

Successful recall:

```ts
const sizes = ["small", "medium", "large"] as const;

type AllSizes = typeof sizes;
// readonly ["small", "medium", "large"]

type Size = (typeof sizes)[number];
// "small" | "medium" | "large"
```

Tuple elements are separated with commas. Union members are separated with `|`.

## Completed Question

Why does this infer different types?

```ts
const age = 30; // type: 30
let score = 30; // type: number
```

Initial answer: both are inferred as `number`.

Correction: `age` is inferred as the literal type `30`, while `score` is inferred
as `number`. The difference comes from whether the variable can be reassigned.

---

# Block 1: Everyday Types

Status: Usable

## Primitive Types

### Mental model

A type describes the set of values a variable is allowed to contain.

The three everyday JavaScript primitive types are:

```ts
let username: string = "Ada";
let score: number = 42;
let isActive: boolean = true;
```

- `string`: text values
- `number`: integers, decimals, `NaN`, and `Infinity`
- `boolean`: `true` or `false`

Use lowercase names. `String`, `Number`, and `Boolean` refer to boxed object types
and should almost never be used in application code.

## Array Types

An array contains zero or more values, normally of the same declared element
type:

```ts
const names: string[] = ["Ada", "Grace"];
const scores: Array<number> = [10, 20];
```

`string[]` and `Array<string>` describe the same kind of mutable array.

```ts
names.push("Lin"); // valid
names.push(42);    // TypeScript error
```

## Tuple Types

A tuple describes a fixed sequence whose positions have known types:

```ts
let userEntry: [string, number] = ["Ada", 36];
```

- Position `0` must be a `string`.
- Position `1` must be a `number`.

```ts
userEntry = ["Grace", 40]; // valid
userEntry = [40, "Grace"]; // TypeScript error
```

### Array versus tuple

```ts
string[]         // any length; every element is a string
[string, number] // two known positions with different types
```

## Object Types

An object type describes required property names and their value types:

```ts
type User = {
  name: string;
  age: number;
  active: boolean;
};

const user: User = {
  name: "Ada",
  age: 36,
  active: true,
};
```

Missing a required property, adding an invalid value type, or misspelling a
property in a fresh object literal produces a TypeScript error.

## Block 1 Memory Hooks

```text
primitive -> one value
array     -> repeated values of an element type
tuple     -> fixed positions with known types
object    -> named properties with known types
```

## Block 1 Completion Exercise 1

```ts
const product: [string, number] = ["Keyboard", 75];
```

Correct because index `0` contains a `string` and index `1` contains a `number`.

## Array Union versus Tuple

```ts
const a: (string | number)[] = ["Keyboard", 75];
const b: [string, number] = ["Keyboard", 75];
```

`a`:

- May have any length.
- Every position may contain either a `string` or a `number`.
- Its order is not represented in the type.

`b`:

- Has two declared positions.
- Index `0` must contain a `string`.
- Index `1` must contain a `number`.

```ts
a[0] // string | number
b[0] // string
b[1] // number
```

### Memory hook

An array type describes its elements. A tuple type describes its positions.

## Block 1 Prediction 1

Given:

```ts
const a: (string | number)[] = [];
a.push("Keyboard");
a.push(75);
a.push(true);

const b: [string, number] = ["Keyboard", 75];
b[0] = "Mouse";
b[0] = 99;
b[1] = 99;
```

Rejected:

```ts
a.push(true); // boolean is not assignable to string | number
b[0] = 99;    // index 0 requires string
```

The remaining operations match the array element union or tuple position.

## Block 1 Completion Exercise 2

```ts
type Product = {
  name: string;
  price: number;
  inStock: boolean;
};

const keyboard: Product = {
  name: "Keyboard",
  price: 75,
  inStock: true,
};
```

The object satisfies the contract because every required property exists and has
the declared value type.

## Required and Excess Object Properties

Given the `Product` type:

```ts
const mouse: Product = {
  name: "Mouse",
  price: "25",
};
```

This has two problems:

- `price` is `string`, but the contract requires `number`.
- `inStock` is required but missing.

```ts
const monitor: Product = {
  name: "Monitor",
  price: 300,
  inStock: true,
  color: "black",
};
```

The fresh object literal has an excess property: `color` is not declared by
`Product`.

### Memory hook

An object must provide every required property with the correct type. A fresh
object literal is also checked for unexpected property names.

## Optional Properties

Use `?` after a property name to allow the property to be omitted:

```ts
type Product = {
  name: string;
  price: number;
  inStock?: boolean;
};

const mouse: Product = {
  name: "Mouse",
  price: 25,
};
```

These declarations do not mean the same thing:

```ts
inStock?: boolean;
// The property may be absent.

inStock: boolean | undefined;
// The property is required, but its value may be undefined.

inStock: boolean | null;
// The property is required, but its value may be null.
```

When reading an optional property, TypeScript includes `undefined`:

```ts
function showStock(product: Product) {
  product.inStock;
  // boolean | undefined
}
```

### Memory hook

```text
?         -> property may be absent
| null    -> property must exist; null is an allowed value
| undefined -> property must exist; undefined is an allowed value
```

Recall result: only `a?: boolean` permits the property to be completely absent.

## Reading Optional Boolean Properties

An optional boolean has three possible runtime states:

```ts
inStock?: boolean;

// true      -> known to be available
// false     -> known to be unavailable
// undefined -> not provided or unknown
```

A truthiness check merges `false` and `undefined`:

```ts
function label(product: Product) {
  return product.inStock ? "Available" : "Unavailable";
}
```

Both of these return `"Unavailable"`:

```ts
label({ name: "Mouse", inStock: false });
label({ name: "Mouse" });
```

If the states have different meanings, check them explicitly:

```ts
function label(product: Product) {
  if (product.inStock === undefined) return "Stock unknown";
  return product.inStock ? "Available" : "Unavailable";
}
```

### Memory hook

An optional boolean is not just yes or no. It may mean yes, no, or unknown.

Recall result:

```text
true      -> "Available"
false     -> "Unavailable"
undefined -> "Stock unknown"
```

## Function Parameters and Inferred Returns

Parameter annotations describe what may enter a function. Return expressions
describe what leaves it.

```ts
function summarizeProduct(
  name: string,
  price: number,
  discount?: number
) {
  const finalPrice =
    discount === undefined ? price : price - discount;

  return `${name}: $${finalPrice}`;
}
```

The inferred return type is `string`.

`discount?: number` means that reading `discount` produces
`number | undefined`. Writing `discount?: number | undefined` is valid but
redundant.

Use an explicit `undefined` check because `0` is a valid discount but is falsy:

```ts
discount === undefined
```

Recall result:

- Correctly annotated `name` as `string` and `price` as `number`.
- Correctly understood that the optional discount is `number | undefined`
  inside the function.
- Correctly inferred the return type as `string`.
- Correctly explained that `if (discount)` skips a valid value of `0`.

## Optional Parameters with Nullish Fallbacks

```ts
function formatUsername(
  name: string,
  nickname?: string
): string {
  const displayedName = nickname ?? name;
  return displayedName.toUpperCase();
}
```

`nickname?: string` means the argument may be omitted. Use `??` when only a
missing value should trigger the fallback:

```ts
formatUsername("Ada", "") // ""
```

`||` would incorrectly replace the valid empty string with `"Ada"`.

Recall result: correctly predicted that an empty nickname is preserved and the
function returns `""`.

Explain-back result: correctly stated that `??` preserves valid falsy values
such as `""`, `0`, and `false`, whereas `||` replaces them. Precise rule: `??`
falls back only for `null` or `undefined`.

Interview result: correctly predicted that both `null ?? "guest"` and
`null || "guest"` produce `"guest"`. `??` preserves other falsy values, but it
does not preserve `null` or `undefined`.

Final recall result: correctly predicted that `false ?? true` returns `false`
because `false` is neither `null` nor `undefined`.

## `void` versus `never`

`void` means a function completes normally without returning a useful value:

```ts
function logMessage(message: string): void {
  console.log(message);
}
```

`never` means the function cannot complete normally:

```ts
function fail(message: string): never {
  throw new Error(message);
}
```

Memory hook:

```text
void  -> returns control, no useful value
never -> never returns control normally
```

Recall result: correctly identified that execution can reach the line after
`logMessage()`, but not the line after `fail()` when it throws.

```ts
function loop(): never {
  while (true) {}
}
```

This is also `never`: it does not throw, but its infinite loop means it never
returns control normally.

Explain-back result: correctly explained that `while (true) {}` never stops
running.

A `void` function may use a bare return:

```ts
function save(): void {
  return;
}
```

This returns control to the caller but does not return a useful value.

Recall result: correctly distinguished a bare `return;` in a `void` function
from returning a useful value.

## Safe Use of `unknown`

An `unknown` value cannot be used through type-specific properties or methods
until a runtime check narrows its type:

```ts
function getLength(value: unknown): number {
  if (typeof value === "string") {
    return value.length;
  }

  return 0;
}
```

Before the check, TypeScript does not know whether `value` has a `.length`
property. Inside the branch, `typeof value === "string"` narrows it to `string`.

Explain-back result: correctly stated that `unknown` requires a type check.
Refinement: TypeScript first reports a static diagnostic; unsafe access could
also fail at runtime for some actual values.

Faded example result:

```ts
function getLength(value: unknown): number {
  if (typeof value === "string") {
    return value.length;
  }

  if (Array.isArray(value)) {
    return value.length;
  }

  return 0;
}
```

The string guard was completed correctly. The attempted array check used
`typeof value === Array<any>`, but `Array<any>` is compile-time type syntax, not
a runtime value suitable for `typeof`. Use the built-in runtime guard
`Array.isArray(value)`.

JavaScript reports arrays as objects:

```ts
typeof ["a", "b"]          // "object"
Array.isArray(["a", "b"])  // true
```

Memory hook: use `typeof` for primitive checks and `Array.isArray()` for arrays.

Recall result: correctly predicted that `typeof ["a", "b"]` returns `"object"`.
Follow-up recall passed: `Array.isArray(["a", "b"])` is `true`, while
`Array.isArray("hello")` is `false`.

## Independent `unknown` Exercise

```ts
function normalize(value: unknown): string {
  if (typeof value === "string") {
    return value.toUpperCase();
  }

  if (Array.isArray(value)) {
    return value.length.toString();
  }

  return "Unsupported";
}
```

The implementation safely narrows strings with `typeof`, arrays with
`Array.isArray`, and returns a `string` on every path. It uses neither `any` nor
an assertion.

Independent practice result: passed without hints.

Explain-back result: understood that a runtime check makes `.length` safe.
Precision correction: the array branch is narrowed by `Array.isArray(value)`,
not by `typeof`.

Correction recall passed:

```ts
typeof value === "string" // value: string
Array.isArray(value)      // value: array (any[] with the built-in guard)
```

Interview result: correctly explained that API data should begin as `unknown`
because it forces runtime narrowing before use, whereas `any` bypasses
TypeScript's checks.

## Optional Chaining

Optional chaining safely reads through a value that may be `null` or
`undefined`:

```ts
type User = {
  profile?: {
    name: string;
  };
};

function getName(user: User): string {
  return user.profile?.name ?? "Anonymous";
}
```

If `profile` exists, `?.` reads `name`. If it is absent, the expression produces
`undefined`, and `??` supplies the fallback.

```ts
getName({ profile: { name: "Ada" } }) // "Ada"
getName({})                           // "Anonymous"
```

Prediction result: both outputs were correct.

Empty-value recall passed:

```ts
getName({ profile: { name: "" } }) // ""
```

`??` triggers only for `null` or `undefined`, so it preserves the valid empty
string.

## Combined Safe API-Boundary Exercise

```ts
function readFirstItem(data: unknown): string {
  if (
    Array.isArray(data) &&
    data.length > 0 &&
    typeof data[0] === "string"
  ) {
    return data[0].toUpperCase();
  }

  return "Invalid data";
}
```

The guard establishes that the unknown value is an array, contains a first
item, and that the first item is a string before using a string method.

```ts
readFirstItem([42, "grace"]) // "Invalid data"
```

Only the first item matters. Independent combined exercise: passed without
hints.

Explain-back passed: because `data` starts as `unknown`, it must first be
narrowed to an array before indexed access such as `data[0]` is safe.

Senior follow-up passed: `data.length > 0` is not strictly required here.
For an empty array, `data[0]` is `undefined`, so
`typeof data[0] === "string"` evaluates to `false`. The explicit length check
may still communicate intent.

Delayed Block 0 recall:

```ts
const roles = ["admin", "editor"] as const;

type Whole = typeof roles;
// readonly ["admin", "editor"]

type Element = (typeof roles)[number];
// "admin" | "editor"
```

The whole tuple type was recalled correctly. The indexed-access result was
mistaken for a tuple and needs another delayed recall.

Correction recall passed:

```ts
const sizes = ["small", "large"] as const;
type Size = (typeof sizes)[number];
// "small" | "large"
```

## Block 1 Recall Questions

1. How does `[string, number]` differ from `(string | number)[]`?
2. What is the difference between `active?: boolean` and
   `active: boolean | undefined`?
3. Why can `if (count)` mishandle a `number | undefined`?
4. How do `void` and `never` differ?
5. Why is `unknown` safer than `any` at an API boundary?
6. Which guards narrow an unknown value to a string and to an array?
7. What does `profile?.name ?? "Anonymous"` do?
8. What is `(typeof sizes)[number]` when
   `sizes = ["small", "large"] as const`?

## Block 1 Answer Key

1. A tuple fixes positional types; the array has variable length and allows
   either element type at every position.
2. `?` permits omission. The union property is required but may contain
   `undefined`.
3. A truthiness check rejects valid `0`; check explicitly for `undefined`.
4. `void` returns control without a useful value; `never` cannot complete
   normally.
5. `unknown` requires narrowing before use; `any` bypasses checking.
6. `typeof value === "string"` and `Array.isArray(value)`.
7. It reads `name` if `profile` exists, otherwise supplies `"Anonymous"`.
8. `"small" | "large"`.

---

# Block 2: Unions and Narrowing

Status: Learning

## Union Types

A union means a value may be one of several types:

```ts
function format(value: string | number): string {
  if (typeof value === "string") {
    return value.toUpperCase();
  }

  return value.toFixed(2);
}
```

Before narrowing, only operations valid for every member of the union are safe.
`toUpperCase()` exists on `string` but not `number`, so it cannot be called on
the original `string | number` value.

Explain-back result: correctly stated that the exact type is not yet known, so
TypeScript cannot know whether the requested method exists.

Control-flow prediction passed:

```ts
if (typeof value === "string") {
  // value: string
  return value.toUpperCase();
}

// value: number
```

The remaining branch is `number` because the string branch returns, eliminating
`string` from subsequent control flow.

## Literal Unions

Literal unions restrict a value to a finite set:

```ts
type Status = "idle" | "loading" | "success" | "error";
```

```ts
let a: Status = "loading"; // valid
let b: Status = "done";    // error
let c: string = "done";    // valid
```

Prediction result: correctly identified the first and third assignments as
valid.

---

# Sources

- [TypeScript Handbook: Everyday Types](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html)
- [TypeScript Handbook: Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html)
- [TypeScript `noEmit`](https://www.typescriptlang.org/tsconfig/noEmit.html)
- [Bun `bunx`](https://bun.sh/docs/pm/bunx)
