import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { lessons } from "../../content/typescript";
import { getDueReviews } from "../../learning/review";
import {
  loadAllProgress,
  type StoredProgress,
} from "../../persistence/db";

function formatDueDate(dueAt: string | null) {
  if (!dueAt) {
    return "After this lesson";
  }

  const due = new Date(dueAt);

  if (due <= new Date()) {
    return "Due now";
  }

  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(due);
}

export function DashboardPage() {
  const [progressById, setProgressById] = useState<
    Record<string, StoredProgress>
  >({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    void loadAllProgress().then((records) => {
      if (!active) return;

      setProgressById(
        Object.fromEntries(records.map((record) => [record.conceptId, record])),
      );
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, []);

  const totalSteps = lessons.reduce(
    (sum, lesson) => sum + lesson.steps.length,
    0,
  );
  const completedSteps = lessons.reduce((sum, lesson) => {
    const done = progressById[lesson.id]?.completedStepIds.length ?? 0;
    return sum + done;
  }, 0);
  const percentage = Math.round((completedSteps / totalSteps) * 100);
  const dueCount = getDueReviews(
    Object.values(progressById),
    lessons,
    new Date(),
  ).length;

  return (
    <div className="dashboard">
      {dueCount > 0 ? (
        <Link className="review-banner" to="/review">
          <span className="status-dot" aria-hidden="true" />
          <span>
            {dueCount} concept{dueCount === 1 ? "" : "s"} due for spaced review.
          </span>
          <strong>Start review →</strong>
        </Link>
      ) : null}

      <section className="dashboard__hero">
        <div>
          <p className="eyebrow">Interview sprint · Block 0 → Block 2</p>
          <h1>Continue where your understanding gets useful.</h1>
          <p className="lede">
            Work the curriculum in order. Each lesson ends with an explanation
            and a senior interview follow-up, then schedules itself for recall.
          </p>
        </div>

        <div className="today-meter" aria-label={`${percentage}% complete`}>
          <span>{loading ? "…" : percentage}%</span>
          <small>all lessons</small>
        </div>
      </section>

      <section className="dashboard__grid" aria-label="Today's learning plan">
        {lessons.map((lesson) => {
          const progress = progressById[lesson.id];
          const completed = progress?.completedStepIds.length ?? 0;
          const total = lesson.steps.length;
          const lessonPercent = Math.round((completed / total) * 100);

          return (
            <article className="resume-panel" key={lesson.id}>
              <div className="resume-panel__meta">
                <span className="status-dot" aria-hidden="true" />
                <span>{progress?.masteryLevel ?? "new"}</span>
              </div>
              <p className="eyebrow">{lesson.block}</p>
              <h2>{lesson.title}</h2>
              <p>{lesson.summary}</p>

              <div className="progress-track" aria-hidden="true">
                <span style={{ width: `${lessonPercent}%` }} />
              </div>

              <div className="resume-panel__footer">
                <span>
                  {completed} of {total} steps complete
                  {progress?.dueAt
                    ? ` · review ${formatDueDate(progress.dueAt)}`
                    : ""}
                </span>
                <Link
                  className="button button--primary"
                  to={`/learn/${lesson.id}`}
                >
                  {completed === 0
                    ? "Start lesson"
                    : completed >= total
                      ? "Review lesson"
                      : "Resume lesson"}
                </Link>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}
