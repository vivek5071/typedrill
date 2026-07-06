/// <reference lib="webworker" />

import ts from "typescript";
import type { CompactDiagnostic } from "../learning/types";

type TypecheckRequest = {
  id: string;
  code: string;
};

type TypecheckResponse = {
  id: string;
  diagnostics: CompactDiagnostic[];
};

const ignoredDiagnosticCodes = new Set([
  2318, // Global types are intentionally omitted in the browser exercise worker.
]);

function categoryName(
  category: ts.DiagnosticCategory,
): CompactDiagnostic["category"] {
  switch (category) {
    case ts.DiagnosticCategory.Error:
      return "error";
    case ts.DiagnosticCategory.Warning:
      return "warning";
    case ts.DiagnosticCategory.Suggestion:
      return "suggestion";
    default:
      return "message";
  }
}

function check(code: string): CompactDiagnostic[] {
  const fileName = "exercise.ts";
  const options: ts.CompilerOptions = {
    strict: true,
    noEmit: true,
    noLib: true,
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext,
  };

  const sourceFile = ts.createSourceFile(
    fileName,
    code,
    options.target ?? ts.ScriptTarget.ES2022,
    true,
  );

  const host: ts.CompilerHost = {
    getSourceFile: (requestedFile) =>
      requestedFile === fileName ? sourceFile : undefined,
    getDefaultLibFileName: () => "lib.d.ts",
    writeFile: () => undefined,
    getCurrentDirectory: () => "/",
    getDirectories: () => [],
    fileExists: (requestedFile) => requestedFile === fileName,
    readFile: (requestedFile) => (requestedFile === fileName ? code : undefined),
    getCanonicalFileName: (requestedFile) => requestedFile,
    useCaseSensitiveFileNames: () => true,
    getNewLine: () => "\n",
  };

  const program = ts.createProgram([fileName], options, host);

  return ts
    .getPreEmitDiagnostics(program)
    .filter(
      (diagnostic) =>
        !ignoredDiagnosticCodes.has(diagnostic.code) &&
        diagnostic.file?.fileName === fileName,
    )
    .map((diagnostic) => {
      const position =
        diagnostic.file && diagnostic.start !== undefined
          ? diagnostic.file.getLineAndCharacterOfPosition(diagnostic.start)
          : { line: 0, character: 0 };

      return {
        code: diagnostic.code,
        category: categoryName(diagnostic.category),
        message: ts.flattenDiagnosticMessageText(
          diagnostic.messageText,
          "\n",
        ),
        line: position.line + 1,
        column: position.character + 1,
      };
    });
}

self.addEventListener("message", (event: MessageEvent<TypecheckRequest>) => {
  const response: TypecheckResponse = {
    id: event.data.id,
    diagnostics: check(event.data.code),
  };

  self.postMessage(response);
});

export {};
