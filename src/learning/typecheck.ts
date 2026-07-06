import type { CompactDiagnostic, ExerciseLanguage } from "./types";

type TypecheckResponse = {
  id: string;
  diagnostics: CompactDiagnostic[];
};

let worker: Worker | null = null;
const pending = new Map<
  string,
  {
    resolve: (diagnostics: CompactDiagnostic[]) => void;
    reject: (reason?: unknown) => void;
  }
>();

function getWorker() {
  if (!worker) {
    worker = new Worker(
      new URL("../workers/typescript.worker.ts", import.meta.url),
      { type: "module" },
    );

    worker.addEventListener(
      "message",
      (event: MessageEvent<TypecheckResponse>) => {
        const request = pending.get(event.data.id);

        if (request) {
          request.resolve(event.data.diagnostics);
          pending.delete(event.data.id);
        }
      },
    );

    worker.addEventListener("error", (event) => {
      for (const request of pending.values()) {
        request.reject(event.error);
      }
      pending.clear();
    });
  }

  return worker;
}

export function typecheck(
  code: string,
  language: ExerciseLanguage = "typescript",
): Promise<CompactDiagnostic[]> {
  const id = crypto.randomUUID();

  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject });
    getWorker().postMessage({ id, code, language });
  });
}
