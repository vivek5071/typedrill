import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { lessons } from "../../content/typescript";
import {
  loadAllProgress,
  loadAttempts,
  resetLearningData,
  type StoredAttempt,
  type StoredProgress,
} from "../../persistence/db";
import {
  exportLearnerState,
  importLearnerState,
} from "../../persistence/export";

export function ProgressPage() {
  const [attempts, setAttempts] = useState<StoredAttempt[]>([]);
  const [progressById, setProgressById] = useState<
    Record<string, StoredProgress>
  >({});
  const [status, setStatus] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function refresh() {
    const [records, log] = await Promise.all([
      loadAllProgress(),
      loadAttempts(),
    ]);
    setProgressById(
      Object.fromEntries(records.map((record) => [record.conceptId, record])),
    );
    setAttempts(log);
  }

  useEffect(() => {
    void refresh();
  }, []);

  async function reset() {
    await resetLearningData();
    await refresh();
    setStatus("Local data reset.");
  }

  async function exportState() {
    const json = await exportLearnerState();
    const url = URL.createObjectURL(
      new Blob([json], { type: "application/json" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = `typedrill-progress-${new Date()
      .toISOString()
      .slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setStatus("Progress exported.");
  }

  async function importState(file: File) {
    try {
      const result = await importLearnerState(await file.text());
      await refresh();
      setStatus(
        `Imported ${result.progress} lesson(s) and ${result.attempts} attempt(s).`,
      );
    } catch {
      setStatus("Import failed: the file is not a valid progress export.");
    }
  }

  const completedSteps = lessons.reduce(
    (sum, lesson) =>
      sum + (progressById[lesson.id]?.completedStepIds.length ?? 0),
    0,
  );
  const totalSteps = lessons.reduce(
    (sum, lesson) => sum + lesson.steps.length,
    0,
  );
  const nextReview = Object.values(progressById)
    .map((record) => record.dueAt)
    .filter((dueAt): dueAt is string => Boolean(dueAt))
    .sort()[0];

  // Calibration: of the items rated "confident", how many were actually right?
  // A low number means the learner mistakes fluency for mastery.
  const rated = attempts.filter((attempt) => attempt.confidence);
  const confident = rated.filter((attempt) => attempt.confidence === "high");
  const confidentCorrect = confident.filter(
    (attempt) => attempt.outcome === "correct",
  ).length;
  const overconfidentMisses = confident.length - confidentCorrect;

  return (
    <div className="progress-page">
      <header>
        <p className="eyebrow">Learning record</p>
        <h1>Progress is evidence, not vibes.</h1>
        <p className="lede">
          Mastery advances through independent attempts, delayed recall, and
          explanation.
        </p>
      </header>

      <section className="progress-summary">
        <div>
          <small>Lessons started</small>
          <strong>
            {Object.keys(progressById).length} / {lessons.length}
          </strong>
        </div>
        <div>
          <small>Completed steps</small>
          <strong>
            {completedSteps} / {totalSteps}
          </strong>
        </div>
        <div>
          <small>Attempts recorded</small>
          <strong>{attempts.length}</strong>
        </div>
        <div>
          <small>Next review</small>
          <strong>
            {nextReview ? new Date(nextReview).toLocaleString() : "Not scheduled"}
          </strong>
        </div>
      </section>

      {rated.length > 0 ? (
        <section className="calibration" aria-label="Confidence calibration">
          <div>
            <p className="eyebrow">Calibration</p>
            <p>
              When you rated a review <strong>Confident</strong>, you were right{" "}
              {confidentCorrect} of {confident.length} times.
              {overconfidentMisses > 0
                ? ` ${overconfidentMisses} confident miss${
                    overconfidentMisses === 1 ? "" : "es"
                  } mean fluency is outrunning recall on those concepts.`
                : " Your confidence is tracking your recall."}
            </p>
          </div>
        </section>
      ) : null}

      <section className="lesson-mastery" aria-label="Mastery by lesson">
        <ol>
          {lessons.map((lesson) => {
            const record = progressById[lesson.id];
            const completed = record?.completedStepIds.length ?? 0;
            return (
              <li key={lesson.id}>
                <div>
                  <strong>{lesson.title}</strong>
                  <p>
                    {record?.masteryLevel ?? "new"} · {completed} /{" "}
                    {lesson.steps.length} steps
                  </p>
                </div>
                <Link to={`/learn/${lesson.id}`}>Open</Link>
              </li>
            );
          })}
        </ol>
      </section>

      <section className="backup-panel" aria-label="Back up your progress">
        <div>
          <p className="eyebrow">Back up and restore</p>
          <p>
            Progress lives in this browser. Export a JSON backup to keep it
            across machines, browsers, or a wiped store, and import it to
            restore.
          </p>
        </div>
        <div className="backup-panel__actions">
          <button
            className="button button--quiet"
            type="button"
            onClick={() => void exportState()}
          >
            Export progress
          </button>
          <button
            className="button button--quiet"
            type="button"
            onClick={() => fileInputRef.current?.click()}
          >
            Import progress
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) void importState(file);
              event.target.value = "";
            }}
          />
        </div>
        {status ? (
          <p className="backup-panel__status" aria-live="polite">
            {status}
          </p>
        ) : null}
      </section>

      <section className="attempt-log">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Attempt history</p>
            <h2>What the system has observed</h2>
          </div>
          <button
            className="text-button"
            type="button"
            onClick={() => void reset()}
          >
            Reset local data
          </button>
        </div>

        {attempts.length === 0 ? (
          <div className="empty-state">
            <p>No attempts yet.</p>
            <Link to={`/learn/${lessons[0]?.id ?? ""}`}>Start the first lesson</Link>
          </div>
        ) : (
          <ol>
            {attempts.map((attempt) => (
              <li key={attempt.id}>
                <span
                  className={`attempt-mark attempt-mark--${attempt.outcome}`}
                  aria-hidden="true"
                />
                <div>
                  <strong>{attempt.stepId.replaceAll("-", " ")}</strong>
                  <p>
                    {attempt.outcome} · {attempt.assistanceLevel}
                  </p>
                </div>
                <time dateTime={attempt.submittedAt}>
                  {new Date(attempt.submittedAt).toLocaleTimeString([], {
                    hour: "numeric",
                    minute: "2-digit",
                  })}
                </time>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}
