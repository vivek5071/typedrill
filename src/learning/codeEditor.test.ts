import { describe, expect, it } from "vitest";
import { insertIndent } from "./codeEditor";

describe("code editor keyboard behavior", () => {
  it("inserts two spaces at the cursor when Tab is pressed", () => {
    expect(insertIndent("case \"empty\":\nreturn", 14, 14)).toEqual({
      value: "case \"empty\":\n  return",
      selectionStart: 16,
      selectionEnd: 16,
    });
  });

  it("replaces selected text with the indentation", () => {
    expect(insertIndent("return state", 0, 6)).toEqual({
      value: "   state",
      selectionStart: 2,
      selectionEnd: 2,
    });
  });
});
