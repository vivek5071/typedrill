import { Fragment, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { drills, lessons, tracks } from "../../content";
import { getDueReviews } from "../../learning/review";
import {
  loadAllProgress,
  type StoredProgress,
} from "../../persistence/db";

function formatDueDate(dueAt: string) {
  const due = new Date(dueAt);

  if (due <= new Date()) {
    return "now";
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

  const completedOf = (lessonId: string) =>
    progressById[lessonId]?.completedStepIds.length ?? 0;

  const totalSteps = lessons.reduce(
    (sum, lesson) => sum + lesson.steps.length,
    0,
  );
  const completedSteps = lessons.reduce(
    (sum, lesson) => sum + completedOf(lesson.id),
    0,
  );
  const percentage = Math.round((completedSteps / totalSteps) * 100);

  const now = new Date();
  const dueCount = getDueReviews(
    Object.values(progressById),
    lessons,
    now,
  ).length;
  const nextDueAt = Object.values(progressById)
    .map((progress) => progress.dueAt)
    .filter(
      (dueAt): dueAt is string => dueAt !== null && new Date(dueAt) > now,
    )
    .sort()[0];

  // The one thing to do right now: first lesson with steps remaining.
  const nextLesson = lessons.find(
    (lesson) => completedOf(lesson.id) < lesson.steps.length,
  );
  const laterLessons = lessons.filter((lesson) => lesson !== nextLesson);

  const nextCompleted = nextLesson ? completedOf(nextLesson.id) : 0;
  const nextTotal = nextLesson?.steps.length ?? 0;
  const nextPercent =
    nextTotal > 0 ? Math.round((nextCompleted / nextTotal) * 100) : 0;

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
          <p className="eyebrow">Interview sprint · TypeScript + React</p>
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

      {nextLesson ? (
        <section className="resume-panel" aria-label="Continue learning">
          <div className="resume-panel__meta">
            <span className="status-dot" aria-hidden="true" />
            <span>
              {progressById[nextLesson.id]?.masteryLevel ?? "new"}
            </span>
          </div>
          <p className="eyebrow">{nextLesson.block}</p>
          <h2>{nextLesson.title}</h2>
          <p>{nextLesson.summary}</p>

          <div className="progress-track" aria-hidden="true">
            <span style={{ width: `${nextPercent}%` }} />
          </div>

          <div className="resume-panel__footer">
            <span>
              {nextCompleted === 0
                ? `${nextTotal} steps · about 15 minutes`
                : `${nextCompleted} of ${nextTotal} steps complete · ${
                    nextTotal - nextCompleted
                  } to go`}
            </span>
            <Link
              className="button button--primary"
              to={`/learn/${nextLesson.id}`}
            >
              {nextCompleted === 0 ? "Start lesson" : "Resume lesson"}
            </Link>
          </div>
        </section>
      ) : (
        <section className="resume-panel" aria-label="Curriculum complete">
          <h2>Every lesson is complete.</h2>
          <p>
            Keep the concepts warm: run a mixed drill, or wait for the next
            spaced review to come due.
          </p>
          <div className="resume-panel__footer">
            <span>
              {nextDueAt
                ? `Next review ${formatDueDate(nextDueAt)}`
                : "No reviews scheduled."}
            </span>
            <Link className="button button--primary" to="/drill">
              Start drill
            </Link>
          </div>
        </section>
      )}

      {laterLessons.length > 0 ? (
        <section className="lesson-list" aria-label="Rest of the curriculum">
          <h3 className="lesson-list__title">Up next</h3>
          {tracks.map((track) => {
            const trackLessons = track.lessons.filter(
              (lesson) => lesson !== nextLesson,
            );
            if (trackLessons.length === 0) return null;

            return (
              <Fragment key={track.id}>
                {tracks.length > 1 ? (
                  <p className="eyebrow">{track.title}</p>
                ) : null}
                {trackLessons.map((lesson) => {
                  const completed = completedOf(lesson.id);
                  const total = lesson.steps.length;
                  const done = completed >= total;

                  return (
                    <Link
                      className="lesson-row"
                      key={lesson.id}
                      to={`/learn/${lesson.id}`}
                    >
                      <span className="lesson-row__body">
                        <span className="eyebrow">{lesson.block}</span>
                        <strong>{lesson.title}</strong>
                      </span>
                      <span className="lesson-row__status">
                        {done
                          ? "Completed · review anytime"
                          : completed > 0
                            ? `${completed} of ${total} steps`
                            : `${total} steps`}
                      </span>
                      <span className="lesson-row__action" aria-hidden="true">
                        →
                      </span>
                    </Link>
                  );
                })}
              </Fragment>
            );
          })}
        </section>
      ) : null}

      <section className="dashboard__strip" aria-label="Practice and review">
        <Link className="strip-card" to="/drill">
          <strong>Mixed drill</strong>
          <span>{drills.length} scenarios · pick the technique that fits</span>
        </Link>
        <div className="strip-card strip-card--static">
          <strong>Spaced review</strong>
          <span>
            {dueCount > 0
              ? `${dueCount} due now`
              : nextDueAt
                ? `Next review ${formatDueDate(nextDueAt)}`
                : "Unlocks after you finish a lesson"}
          </span>
        </div>
      </section>
    </div>
  );
}
