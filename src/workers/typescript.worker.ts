/// <reference lib="webworker" />

import type { CompactDiagnostic, ExerciseLanguage } from "../learning/types";
import { check } from "./checkCode";

type TypecheckRequest = {
  id: string;
  code: string;
  language?: ExerciseLanguage;
};

type TypecheckResponse = {
  id: string;
  diagnostics: CompactDiagnostic[];
};

self.addEventListener("message", (event: MessageEvent<TypecheckRequest>) => {
  const response: TypecheckResponse = {
    id: event.data.id,
    diagnostics: check(event.data.code, event.data.language),
  };

  self.postMessage(response);
});

export {};
