import {
  useEffect,
  useMemo,
  useState,
  type KeyboardEvent,
} from "react";
import { Link, useParams } from "react-router-dom";
import { getLesson } from "../../content";
import { useLessonProgress } from "../../hooks/useLessonProgress";
import { insertIndent } from "../../learning/codeEditor";
import {
  evaluateCodePatterns,
  evaluateExplanation,
  evaluateShortAnswer,
} from "../../learning/evaluator";
import { scheduleNextReview } from "../../learning/scheduler";
import { typecheck } from "../../learning/typecheck";
import type {
  AssistanceLevel,
  AttemptOutcome,
  CompactDiagnostic,
  ExerciseCheck,
  LessonStep,
} from "../../learning/types";
import { recordAttempt } from "../../persistence/db";

type SubmissionState = {
  passed: boolean;
  message: string;
  checks?: ExerciseCheck[];
};

function stageLabel(stage: LessonStep["stage"]) {
  return stage.replaceAll("-", " ");
}

export function LessonPage() {
  const { lessonId } = useParams();
  const lesson = lessonId ? getLesson(lessonId) : undefined;
  const steps = lesson?.steps ?? [];

  const { progress, loading, updateProgress } = useLessonProgress(
    lesson?.id ?? "",
  );
  const [answer, setAnswer] = useState("");
  const [selectedChoice, setSelectedChoice] = useState("");
  const [code, setCode] = useState("");
  const [diagnostics, setDiagnostics] = useState<CompactDiagnostic[] | null>(
    null,
  );
  const [submission, setSubmission] = useState<SubmissionState | null>(null);
  const [hintIndex, setHintIndex] = useState(-1);
  const [checkingTypes, setCheckingTypes] = useState(false);
  const [viewIndex, setViewIndex] = useState(0);

  const stepIndex = Math.min(
    progress.currentStepIndex,
    Math.max(steps.length - 1, 0),
  );
  const step = steps[stepIndex];
  const lessonComplete =
    steps.length > 0 && progress.currentStepIndex >= steps.length;

  useEffect(() => {
    if (step?.kind === "code") {
      setCode(step.starterCode);
    } else {
      setCode("");
    }

    setAnswer("");
    setSelectedChoice("");
    setDiagnostics(null);
    setSubmission(null);
    setHintIndex(-1);
  }, [step]);

  // Follow the active step forward, but let the learner step back to review
  // earlier steps. Keyed on the active index so peeking never resets answers.
  useEffect(() => {
    setViewIndex(stepIndex);
  }, [stepIndex]);

  const assistanceLevel: AssistanceLevel = useMemo(() => {
    if (hintIndex < 0) return "independent";
    if (hintIndex === 0) return "orientation-hint";
    if (hintIndex === 1) return "targeted-hint";
    return "strategy-hint";
  }, [hintIndex]);

  if (!lesson) {
    return (
      <section className="completion-page">
        <p className="eyebrow">Lesson not found</p>
        <h1>That lesson does not exist.</h1>
        <div className="completion-page__actions">
          <Link className="button button--primary" to="/">
            Return to today
          </Link>
        </div>
      </section>
    );
  }

  if (loading) {
    return <div className="loading-state">Loading your lesson…</div>;
  }

  async function persistAttempt(
    passed: boolean,
    submittedAnswer: string,
    outcome: AttemptOutcome = passed ? "correct" : "incorrect",
  ) {
    if (!step) return;

    await recordAttempt({
      id: crypto.randomUUID(),
      conceptId: progress.conceptId,
      stepId: step.id,
      answer: submittedAnswer,
      outcome,
      assistanceLevel,
      submittedAt: new Date().toISOString(),
    });
  }

  async function completeStep() {
    if (!step) return;

    const completedStepIds = Array.from(
      new Set([...progress.completedStepIds, step.id]),
    );
    const isLastStep = stepIndex === steps.length - 1;
    const schedule = isLastStep
      ? scheduleNextReview({
          now: new Date(),
          currentIntervalIndex: progress.intervalIndex,
          outcome: "correct",
          assistanceLevel,
        })
      : null;

    await updateProgress({
      ...progress,
      currentStepIndex: stepIndex + 1,
      completedStepIds,
      masteryLevel: isLastStep ? "usable" : "learning",
      intervalIndex: schedule?.intervalIndex ?? progress.intervalIndex,
      dueAt: schedule?.dueAt ?? progress.dueAt,
      updatedAt: new Date().toISOString(),
    });
  }

  // Expertise reversal: a learner who aced the pretest already has the schema,
  // so let them fade the instructional scaffolding and go straight to the
  // generative work, keeping explain-back and the interview follow-up.
  async function skipToExercise() {
    const exerciseIndex = steps.findIndex(
      (lessonStep) => lessonStep.stage === "independent-exercise",
    );

    if (exerciseIndex <= stepIndex) {
      await completeStep();
      return;
    }

    const skippedIds = steps.slice(0, exerciseIndex).map((s) => s.id);
    await updateProgress({
      ...progress,
      currentStepIndex: exerciseIndex,
      completedStepIds: Array.from(
        new Set([...progress.completedStepIds, ...skippedIds]),
      ),
      masteryLevel: "learning",
      updatedAt: new Date().toISOString(),
    });
  }

  async function submitCurrentStep() {
    if (!step) return;

    if (step.kind === "reading") {
      await persistAttempt(true, "Read");
      await completeStep();
      return;
    }

    if (step.kind === "choice") {
      const passed = selectedChoice === step.correctAnswer;
      const message = passed ? step.successFeedback : step.errorFeedback;
      setSubmission({ passed, message });
      await persistAttempt(passed, selectedChoice);
      return;
    }

    if (step.kind === "short-answer") {
      const result = evaluateShortAnswer(answer, step);
      setSubmission(result);
      await persistAttempt(result.passed, answer);
      return;
    }

    if (step.kind === "explanation") {
      const result = evaluateExplanation(answer, step);
      setSubmission({
        passed: result.passed,
        message: result.passed
          ? "That explanation contains the important reasoning."
          : "Your answer is close, but one or more pieces of the model are missing.",
        checks: result.checks,
      });
      await persistAttempt(result.passed, answer);
      return;
    }

    if (step.kind === "code") {
      setCheckingTypes(true);
      const nextDiagnostics = await typecheck(code, step.language);
      const patternChecks = evaluateCodePatterns(code, step.requiredPatterns);
      const compilerPassed = nextDiagnostics.length === 0;
      const checks: ExerciseCheck[] = [
        {
          passed: compilerPassed,
          message: compilerPassed
            ? "TypeScript reports no errors."
            : "Resolve the TypeScript diagnostic before continuing.",
        },
        ...patternChecks,
      ];
      const passed = checks.every((check) => check.passed);

      setDiagnostics(nextDiagnostics);
      setSubmission({
        passed,
        message: passed
          ? "All lesson checks pass."
          : "Not all checks pass yet. Use the compiler message and lesson checks below.",
        checks,
      });
      setCheckingTypes(false);
      await persistAttempt(passed, code);
    }
  }

  async function checkTypesOnly() {
    if (step?.kind !== "code") return;

    setCheckingTypes(true);
    setDiagnostics(await typecheck(code, step.language));
    setCheckingTypes(false);
  }

  function handleCodeEditorKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key !== "Tab" || event.shiftKey) return;

    event.preventDefault();

    const editor = event.currentTarget;
    const edit = insertIndent(
      editor.value,
      editor.selectionStart,
      editor.selectionEnd,
    );

    setCode(edit.value);
    requestAnimationFrame(() => {
      editor.setSelectionRange(edit.selectionStart, edit.selectionEnd);
    });
  }

  async function handleDontKnow() {
    setSubmission({
      passed: false,
      message:
        "Good call. Naming uncertainty is useful data. Take the first hint, then make an attempt.",
    });
    setHintIndex((current) => Math.max(current, 0));
    await persistAttempt(false, "I don't know", "skipped");
  }

  if (lessonComplete) {
    return (
      <section className="completion-page">
        <p className="eyebrow">Lesson complete</p>
        <h1>{lesson.title} is now usable.</h1>
        <p>
          The concept is scheduled for delayed retrieval. One successful review
          on another day will provide the next mastery signal.
        </p>
        <div className="completion-page__actions">
          <Link className="button button--primary" to="/">
            Return to today
          </Link>
          <Link className="button button--quiet" to="/progress">
            View progress
          </Link>
        </div>
      </section>
    );
  }

  if (!step) {
    return <div className="loading-state">Loading your lesson…</div>;
  }

  const canSubmit =
    step.kind === "reading" ||
    step.kind === "code" ||
    (step.kind === "choice" && selectedChoice.length > 0) ||
    ((step.kind === "short-answer" || step.kind === "explanation") &&
      answer.trim().length > 0);

  // A pretest is a guess before instruction: no hints, and any answer advances.
  const isPretest = step.stage === "pretest";
  const canContinue = Boolean(submission?.passed || (isPretest && submission));

  // viewStep is what's on screen; when it trails the active step the learner is
  // reviewing an earlier, already-completed step (read-only, no submitting).
  const viewStep = steps[viewIndex] ?? step;
  const isReviewing = viewIndex < stepIndex;
  const canGoBack = viewIndex > 0;

  return (
    <div className="lesson-page">
      <header className="lesson-header">
        <div>
          <p className="eyebrow">{lesson.block}</p>
          <h1>{lesson.title}</h1>
        </div>
        <div className="lesson-header__progress">
          <span>
            {viewIndex + 1} / {steps.length}
          </span>
          <div className="progress-track" aria-hidden="true">
            <span
              style={{
                width: `${((viewIndex + 1) / steps.length) * 100}%`,
              }}
            />
          </div>
        </div>
      </header>

      <div className="lesson-workspace">
        <aside className="lesson-rail" aria-label="Lesson steps">
          {steps.map((lessonStep, index) => (
            <button
              key={lessonStep.id}
              type="button"
              disabled={index > stepIndex}
              onClick={() => setViewIndex(index)}
              className={[
                "lesson-rail__step",
                index === viewIndex ? "is-current" : "",
                index < stepIndex ? "is-complete" : "",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              <span>{index < stepIndex ? "✓" : index + 1}</span>
              <small>{stageLabel(lessonStep.stage)}</small>
            </button>
          ))}
        </aside>

        <section className="lesson-card">
          <div className="lesson-card__prompt">
            <p className="eyebrow">{viewStep.eyebrow}</p>
            <h2>{viewStep.title}</h2>
            <p>{viewStep.instruction}</p>

            {viewStep.kind === "reading" &&
              viewStep.body.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}

            {"code" in viewStep && viewStep.code ? (
              <pre className="code-block">
                <code>{viewStep.code}</code>
              </pre>
            ) : null}

            {viewStep.kind === "reading" && viewStep.memoryHook ? (
              <blockquote>{viewStep.memoryHook}</blockquote>
            ) : null}
          </div>

          <div className="lesson-card__response">
            {isReviewing ? (
              <div aria-live="polite">
                {viewStep.kind === "choice" ? (
                  <div className="choice-list">
                    {viewStep.options.map((option) => (
                      <label key={option.value} className="choice">
                        <input type="radio" name={viewStep.id} disabled />
                        <span>{option.label}</span>
                      </label>
                    ))}
                  </div>
                ) : null}
                {viewStep.kind === "code" ? (
                  <pre className="lesson-card__code">
                    <code>{viewStep.starterCode}</code>
                  </pre>
                ) : null}
                <p>
                  You already completed this step. Use Next to get back to
                  where you left off.
                </p>
              </div>
            ) : null}
            {!isReviewing && (
              <>
            {step.kind === "choice" ? (
              <div className="choice-list">
                {step.options.map((option) => (
                  <label key={option.value} className="choice">
                    <input
                      type="radio"
                      name={step.id}
                      value={option.value}
                      checked={selectedChoice === option.value}
                      onChange={(event) =>
                        setSelectedChoice(event.target.value)
                      }
                    />
                    <span>{option.label}</span>
                  </label>
                ))}
              </div>
            ) : null}

            {step.kind === "short-answer" ? (
              <label className="answer-field">
                <span>Your answer</span>
                <input
                  value={answer}
                  onChange={(event) => setAnswer(event.target.value)}
                  placeholder="first expression, second expression"
                  autoComplete="off"
                />
              </label>
            ) : null}

            {step.kind === "explanation" ? (
              <label className="answer-field">
                <span>Your explanation</span>
                <textarea
                  value={answer}
                  onChange={(event) => setAnswer(event.target.value)}
                  rows={7}
                  placeholder="Explain the reasoning in your own words…"
                />
              </label>
            ) : null}

            {step.kind === "code" ? (
              <div className="editor-shell">
                <div className="editor-shell__bar">
                  <span>
                    {step.language === "react" ? "exercise.tsx" : "exercise.ts"}
                  </span>
                  <button
                    type="button"
                    onClick={() => setCode(step.starterCode)}
                  >
                    Reset
                  </button>
                </div>
                <textarea
                  className="code-editor"
                  aria-label="TypeScript exercise editor"
                  spellCheck={false}
                  value={code}
                  onChange={(event) => setCode(event.target.value)}
                  onKeyDown={handleCodeEditorKeyDown}
                />
                <div className="editor-shell__actions">
                  <button
                    className="button button--quiet"
                    type="button"
                    disabled={checkingTypes}
                    onClick={() => void checkTypesOnly()}
                  >
                    {checkingTypes ? "Checking…" : "Check types"}
                  </button>
                </div>
              </div>
            ) : null}

            {diagnostics && diagnostics.length === 0 ? (
              <div className="diagnostics diagnostics--clean" aria-live="polite">
                <strong>No type errors.</strong>
              </div>
            ) : null}

            {diagnostics && diagnostics.length > 0 ? (
              <div className="diagnostics" aria-live="polite">
                <strong>TypeScript diagnostics</strong>
                {diagnostics.map((diagnostic) => (
                  <div
                    key={`${diagnostic.code}-${diagnostic.line}-${diagnostic.column}`}
                    className="diagnostic"
                  >
                    <span>
                      {diagnostic.line}:{diagnostic.column}
                    </span>
                    <p>{diagnostic.message}</p>
                  </div>
                ))}
              </div>
            ) : null}

            {hintIndex >= 0 && step.hints[hintIndex] ? (
              <div className="hint" aria-live="polite">
                <span>Hint {hintIndex + 1}</span>
                <p>{step.hints[hintIndex]}</p>
              </div>
            ) : null}

            {submission ? (
              <div
                className={`feedback ${
                  submission.passed || isPretest ? "is-success" : "is-error"
                }`}
                aria-live="polite"
              >
                <strong>
                  {submission.passed
                    ? "Correct"
                    : isPretest
                      ? "Good guess"
                      : "Try once more"}
                </strong>
                <p>{submission.message}</p>
                {submission.checks ? (
                  <ul>
                    {submission.checks.map((check) => (
                      <li
                        key={check.message}
                        className={check.passed ? "is-passed" : "is-missing"}
                      >
                        {check.passed ? "✓" : "○"} {check.message}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            ) : null}
              </>
            )}

            <footer className="lesson-actions">
              <div className="lesson-actions__help">
                {canGoBack ? (
                  <button
                    className="button button--quiet"
                    type="button"
                    onClick={() => setViewIndex(viewIndex - 1)}
                  >
                    ← Back
                  </button>
                ) : null}
                {!isReviewing && step.kind !== "reading" && !isPretest ? (
                  <button
                    className="text-button"
                    type="button"
                    onClick={() => void handleDontKnow()}
                  >
                    I don&apos;t know
                  </button>
                ) : null}
                {!isReviewing && !isPretest ? (
                  <button
                    className="button button--quiet"
                    type="button"
                    disabled={
                      step.hints.length === 0 ||
                      hintIndex >= step.hints.length - 1
                    }
                    onClick={() =>
                      setHintIndex((current) =>
                        Math.min(current + 1, step.hints.length - 1),
                      )
                    }
                  >
                    {hintIndex < 0 ? "Give me a hint" : "Stronger hint"}
                  </button>
                ) : null}
              </div>

              {isReviewing ? (
                <button
                  className="button button--primary"
                  type="button"
                  onClick={() => setViewIndex(viewIndex + 1)}
                >
                  {viewIndex + 1 === stepIndex ? "Resume" : "Next"}
                </button>
              ) : isPretest && submission?.passed ? (
                <div className="lesson-actions__choices">
                  <button
                    className="button button--quiet"
                    type="button"
                    onClick={() => void completeStep()}
                  >
                    Walk me through it
                  </button>
                  <button
                    className="button button--primary"
                    type="button"
                    onClick={() => void skipToExercise()}
                  >
                    Skip to the exercise
                  </button>
                </div>
              ) : canContinue ? (
                <button
                  className="button button--primary"
                  type="button"
                  onClick={() => void completeStep()}
                >
                  Continue
                </button>
              ) : (
                <button
                  className="button button--primary"
                  type="button"
                  disabled={!canSubmit || checkingTypes}
                  onClick={() => void submitCurrentStep()}
                >
                  {step.kind === "reading"
                    ? "I understand"
                    : step.kind === "code"
                      ? "Run lesson checks"
                      : "Submit answer"}
                </button>
              )}
            </footer>
          </div>
        </section>
      </div>
    </div>
  );
}
