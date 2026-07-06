import { useEffect, useMemo, useState, type KeyboardEvent } from "react";
import { Link } from "react-router-dom";
import { lessons } from "../../content";
import { insertIndent } from "../../learning/codeEditor";
import { evaluateCodePatterns } from "../../learning/evaluator";
import {
  buildReviewItems,
  getDueReviews,
  masteryAfterReview,
  summarizeReview,
  type DueReview,
  type ReviewStep,
} from "../../learning/review";
import { scheduleNextReview } from "../../learning/scheduler";
import { typecheck } from "../../learning/typecheck";
import type { CompactDiagnostic, Confidence } from "../../learning/types";
import {
  loadAllProgress,
  recordAttempt,
  saveProgress,
} from "../../persistence/db";

type Phase = "loading" | "answering" | "feedback" | "done";

const CONFIDENCE_OPTIONS: { value: Confidence; label: string }[] = [
  { value: "low", label: "Guessing" },
  { value: "medium", label: "Fairly sure" },
  { value: "high", label: "Confident" },
];

export function ReviewPage() {
  const [queue, setQueue] = useState<DueReview[]>([]);
  const [phase, setPhase] = useState<Phase>("loading");
  const [lessonPos, setLessonPos] = useState(0);
  const [itemPos, setItemPos] = useState(0);
  const [results, setResults] = useState<boolean[]>([]);

  const [confidence, setConfidence] = useState<Confidence | "">("");
  const [selectedChoice, setSelectedChoice] = useState("");
  const [code, setCode] = useState("");
  const [diagnostics, setDiagnostics] = useState<CompactDiagnostic[]>([]);
  const [passed, setPassed] = useState(false);
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    void loadAllProgress().then((progress) => {
      setQueue(getDueReviews(progress, lessons, new Date()));
      setPhase("answering");
    });
  }, []);

  const current = queue[lessonPos];
  const items = useMemo(
    () => (current ? buildReviewItems(current.lesson) : []),
    [current],
  );
  const item = items[itemPos];

  useEffect(() => {
    setConfidence("");
    setSelectedChoice("");
    setCode(item?.kind === "code" ? item.starterCode : "");
    setDiagnostics([]);
    setPassed(false);
  }, [item]);

  if (phase === "loading") {
    return <div className="loading-state">Checking your review queue…</div>;
  }

  if (!current || !item) {
    return (
      <section className="completion-page">
        <p className="eyebrow">Spaced review</p>
        <h1>Nothing is due right now.</h1>
        <p>
          Reviews appear here once a finished lesson reaches its scheduled
          recall date. Come back when the dashboard shows a due concept.
        </p>
        <div className="completion-page__actions">
          <Link className="button button--primary" to="/">
            Return to today
          </Link>
        </div>
      </section>
    );
  }

  if (phase === "done") {
    return (
      <section className="completion-page">
        <p className="eyebrow">Spaced review</p>
        <h1>Review session complete.</h1>
        <p>
          Each concept was rescheduled from how you retrieved it. Independent
          recall pushed the next review further out; a miss brought it back
          soon.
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

  const review: DueReview = current;
  const step: ReviewStep = item;

  async function evaluateItem(): Promise<boolean> {
    if (step.kind === "choice") {
      return selectedChoice === step.correctAnswer;
    }
    const nextDiagnostics = await typecheck(code, step.language);
    setDiagnostics(nextDiagnostics);
    const patternChecks = evaluateCodePatterns(code, step.requiredPatterns);
    return (
      nextDiagnostics.length === 0 &&
      patternChecks.every((check) => check.passed)
    );
  }

  async function submit() {
    if (!confidence) return;
    setChecking(true);
    const itemPassed = await evaluateItem();
    setChecking(false);
    setPassed(itemPassed);
    setPhase("feedback");

    await recordAttempt({
      id: crypto.randomUUID(),
      conceptId: review.lesson.id,
      stepId: step.id,
      answer: step.kind === "choice" ? selectedChoice : code,
      outcome: itemPassed ? "correct" : "incorrect",
      assistanceLevel: "independent",
      confidence,
      submittedAt: new Date().toISOString(),
    });
  }

  async function finishLesson(itemResults: boolean[]) {
    const summary = summarizeReview(itemResults);
    const schedule = scheduleNextReview({
      now: new Date(),
      currentIntervalIndex: review.progress.intervalIndex,
      outcome: summary.outcome,
      assistanceLevel: summary.assistanceLevel,
    });

    await saveProgress({
      ...review.progress,
      intervalIndex: schedule.intervalIndex,
      dueAt: schedule.dueAt,
      masteryLevel: masteryAfterReview(
        review.progress.masteryLevel,
        summary.outcome,
      ),
      updatedAt: new Date().toISOString(),
    });
  }

  async function advance() {
    const itemResults = [...results, passed];

    if (itemPos < items.length - 1) {
      setResults(itemResults);
      setItemPos(itemPos + 1);
      setPhase("answering");
      return;
    }

    await finishLesson(itemResults);

    if (lessonPos < queue.length - 1) {
      setResults([]);
      setItemPos(0);
      setLessonPos(lessonPos + 1);
      setPhase("answering");
    } else {
      setPhase("done");
    }
  }

  function handleEditorKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key !== "Tab" || event.shiftKey) return;
    event.preventDefault();
    const editor = event.currentTarget;
    const edit = insertIndent(
      editor.value,
      editor.selectionStart,
      editor.selectionEnd,
    );
    setCode(edit.value);
    requestAnimationFrame(() =>
      editor.setSelectionRange(edit.selectionStart, edit.selectionEnd),
    );
  }

  const canSubmit =
    confidence !== "" &&
    (step.kind === "code" || selectedChoice.length > 0) &&
    !checking;

  return (
    <div className="lesson-page">
      <header className="lesson-header">
        <div>
          <p className="eyebrow">Spaced review · {review.lesson.block}</p>
          <h1>{review.lesson.title}</h1>
        </div>
        <div className="lesson-header__progress">
          <span>
            Concept {lessonPos + 1} / {queue.length}
          </span>
          <div className="progress-track" aria-hidden="true">
            <span style={{ width: `${((itemPos + 1) / items.length) * 100}%` }} />
          </div>
        </div>
      </header>

      <section className="lesson-card">
        <div className="lesson-card__prompt">
          <p className="eyebrow">
            Retrieval {itemPos + 1} / {items.length}
          </p>
          <h2>{step.title}</h2>
          <p>{step.instruction}</p>
          {step.kind === "choice" && step.code ? (
            <pre className="code-block">
              <code>{step.code}</code>
            </pre>
          ) : null}
        </div>

        <div className="lesson-card__response">
          {step.kind === "choice" ? (
            <div className="choice-list">
              {step.options.map((option) => (
                <label key={option.value} className="choice">
                  <input
                    type="radio"
                    name={step.id}
                    value={option.value}
                    checked={selectedChoice === option.value}
                    disabled={phase === "feedback"}
                    onChange={(event) => setSelectedChoice(event.target.value)}
                  />
                  <span>{option.label}</span>
                </label>
              ))}
            </div>
          ) : (
            <div className="editor-shell">
              <div className="editor-shell__bar">
                <span>review.ts</span>
                <button type="button" onClick={() => setCode(step.starterCode)}>
                  Reset
                </button>
              </div>
              <textarea
                className="code-editor"
                aria-label="TypeScript review editor"
                spellCheck={false}
                value={code}
                disabled={phase === "feedback"}
                onChange={(event) => setCode(event.target.value)}
                onKeyDown={handleEditorKeyDown}
              />
            </div>
          )}

          {diagnostics.length > 0 ? (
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

          {phase === "answering" ? (
            <fieldset className="confidence">
              <legend>Before you check: how sure are you?</legend>
              <div className="confidence__options">
                {CONFIDENCE_OPTIONS.map((option) => (
                  <label key={option.value} className="choice">
                    <input
                      type="radio"
                      name="confidence"
                      value={option.value}
                      checked={confidence === option.value}
                      onChange={() => setConfidence(option.value)}
                    />
                    <span>{option.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          ) : null}

          {phase === "feedback" ? (
            <div
              className={`feedback ${passed ? "is-success" : "is-error"}`}
              aria-live="polite"
            >
              <strong>{passed ? "Retrieved" : "Missed"}</strong>
              <p>
                {passed
                  ? "Independent recall. This concept moves to a longer interval."
                  : "No reveal here by design. This concept returns to a short interval so you see it again soon."}
                {confidence === "high" && !passed
                  ? " You rated this high confidence, so flag it for focused review."
                  : ""}
              </p>
            </div>
          ) : null}

          <footer className="lesson-actions">
            <span className="lesson-actions__help" />
            {phase === "feedback" ? (
              <button
                className="button button--primary"
                type="button"
                onClick={() => void advance()}
              >
                Continue
              </button>
            ) : (
              <button
                className="button button--primary"
                type="button"
                disabled={!canSubmit}
                onClick={() => void submit()}
              >
                {checking ? "Checking…" : "Check recall"}
              </button>
            )}
          </footer>
        </div>
      </section>
    </div>
  );
}
