import ts from "typescript";
import type { CompactDiagnostic, ExerciseLanguage } from "../learning/types";
import reactTypes from "/node_modules/@types/react/index.d.ts?raw";
import reactGlobals from "/node_modules/@types/react/global.d.ts?raw";
import reactJsxRuntime from "/node_modules/@types/react/jsx-runtime.d.ts?raw";
import csstypeTypes from "/node_modules/csstype/index.d.ts?raw";

// The es2020 lib chain plus DOM, bundled as raw text so the react mode can
// type-check against real platform types. ~3 MB on top of the compiler the
// worker already ships — acceptable for a local-first app, and only loaded
// with the worker itself.
const libSources = import.meta.glob(
  "/node_modules/typescript/lib/lib.{es5,es2015,es2016,es2017,es2018,es2019,es2020,decorators,dom}*.d.ts",
  { query: "?raw", import: "default", eager: true },
) as Record<string, string>;

const reactModeFiles = new Map<string, string>([
  ["/node_modules/@types/react/index.d.ts", reactTypes],
  ["/node_modules/@types/react/global.d.ts", reactGlobals],
  ["/node_modules/@types/react/jsx-runtime.d.ts", reactJsxRuntime],
  ["/node_modules/csstype/index.d.ts", csstypeTypes],
]);

for (const [path, text] of Object.entries(libSources)) {
  const name = path.slice(path.lastIndexOf("/") + 1);
  reactModeFiles.set(`/libs/${name}`, text);
}

const ignoredDiagnosticCodes = new Set([
  2318, // Global types are intentionally omitted in the noLib typescript mode.
]);

// The noLib typescript mode deliberately has no runtime surface: no `.length`,
// no `.push`, no `console`. But without a global `Array`/`ReadonlyArray` the
// compiler cannot give an array literal or an `as const` tuple a usable type at
// all, so `ROLES[0]` reported "expression of type '0' can't be used to index
// type '{}'" instead of the assignability error the lesson is teaching.
//
// These declarations carry an index signature and nothing else. Element types
// and tuple indexing resolve correctly; every method still errors, so `code`
// steps stay type-level as documented in AGENTS.md.
const TYPESCRIPT_MODE_GLOBALS = `
interface Array<T> { [index: number]: T; }
interface ReadonlyArray<T> { readonly [index: number]: T; }
`;

const TYPESCRIPT_MODE_GLOBALS_FILE = "/libs/typedrill-globals.d.ts";

const baseOptions: ts.CompilerOptions = {
  strict: true,
  noEmit: true,
  target: ts.ScriptTarget.ES2022,
  module: ts.ModuleKind.ESNext,
};

const optionsByLanguage: Record<ExerciseLanguage, ts.CompilerOptions> = {
  typescript: {
    ...baseOptions,
    noLib: true,
  },
  react: {
    ...baseOptions,
    lib: ["lib.es2020.d.ts", "lib.dom.d.ts"],
    jsx: ts.JsxEmit.ReactJSX,
    moduleResolution: ts.ModuleResolutionKind.Node10,
    skipLibCheck: true,
  },
};

// Lib and @types sources never change at runtime, so parse each once and
// reuse the tree across checks. The exercise file is parsed per check.
const staticSourceCache = new Map<string, ts.SourceFile>();

// Directory index for the compiler's node module resolution probes.
const reactModeDirectories = new Set<string>(["/"]);
for (const file of reactModeFiles.keys()) {
  let dir = file;
  while ((dir = dir.slice(0, dir.lastIndexOf("/"))) !== "") {
    reactModeDirectories.add(dir);
  }
}

function createHost(
  files: Map<string, string>,
  options: ts.CompilerOptions,
  exerciseFileName: string,
): ts.CompilerHost {
  const target = options.target ?? ts.ScriptTarget.ES2022;

  return {
    getSourceFile: (fileName) => {
      const text = files.get(fileName);
      if (text === undefined) return undefined;

      if (fileName === exerciseFileName) {
        return ts.createSourceFile(fileName, text, target, true);
      }

      let cached = staticSourceCache.get(fileName);
      if (!cached) {
        cached = ts.createSourceFile(fileName, text, target, true);
        staticSourceCache.set(fileName, cached);
      }
      return cached;
    },
    getDefaultLibLocation: () => "/libs",
    getDefaultLibFileName: () => "/libs/lib.es2020.d.ts",
    writeFile: () => undefined,
    getCurrentDirectory: () => "/",
    getDirectories: () => [],
    fileExists: (fileName) => files.has(fileName),
    readFile: (fileName) => files.get(fileName),
    directoryExists: (directory) =>
      reactModeDirectories.has(
        directory.endsWith("/") && directory !== "/"
          ? directory.slice(0, -1)
          : directory,
      ),
    getCanonicalFileName: (fileName) => fileName,
    useCaseSensitiveFileNames: () => true,
    getNewLine: () => "\n",
  };
}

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

export function check(
  code: string,
  language: ExerciseLanguage = "typescript",
): CompactDiagnostic[] {
  const fileName = language === "react" ? "/exercise.tsx" : "/exercise.ts";
  const files = new Map(language === "react" ? reactModeFiles : undefined);
  files.set(fileName, code);

  const rootFiles = [fileName];
  if (language === "typescript") {
    files.set(TYPESCRIPT_MODE_GLOBALS_FILE, TYPESCRIPT_MODE_GLOBALS);
    rootFiles.unshift(TYPESCRIPT_MODE_GLOBALS_FILE);
  }

  const options = optionsByLanguage[language];
  const host = createHost(files, options, fileName);
  const program = ts.createProgram(rootFiles, options, host);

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
        message: ts.flattenDiagnosticMessageText(diagnostic.messageText, "\n"),
        line: position.line + 1,
        column: position.character + 1,
      };
    });
}
