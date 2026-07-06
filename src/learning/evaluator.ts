import type {
  ExerciseCheck,
  ExplanationStep,
  ShortAnswerStep,
} from "./types";

function normalize(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replaceAll("`", "")
    .replace(/\s+/g, " ");
}

export function evaluateShortAnswer(
  answer: string,
  step: ShortAnswerStep,
): ExerciseCheck {
  const parts = answer.split(",").map(normalize);

  const passed = step.acceptedAnswers.some(
    (accepted) =>
      accepted.length === parts.length &&
      accepted.every((expected, index) => normalize(expected) === parts[index]),
  );

  return {
    passed,
    message: passed ? step.successFeedback : step.errorFeedback,
  };
}

export function evaluateExplanation(
  answer: string,
  step: ExplanationStep,
): {
  passed: boolean;
  checks: ExerciseCheck[];
} {
  const normalized = normalize(answer);
  const checks = step.criteria.map((criterion) => {
    const passed = criterion.terms.some((term) =>
      normalized.includes(normalize(term)),
    );

    return {
      passed,
      message: criterion.label,
    };
  });

  return {
    passed: checks.every((check) => check.passed),
    checks,
  };
}

export function evaluateCodePatterns(
  code: string,
  patterns: { pattern: string; message: string }[],
): ExerciseCheck[] {
  return patterns.map(({ pattern, message }) => ({
    passed: new RegExp(pattern, "i").test(code),
    message,
  }));
}
