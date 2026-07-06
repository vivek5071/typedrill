import { useState } from "react";
import { Link } from "react-router-dom";
import { getLesson } from "../../content/typescript";
import { mixedDrills } from "../../content/typescript/mixed-drills";
import { shuffleItems, summarizeDrill, type DrillResult } from "../../learning/drill";
import { recordAttempt } from "../../persistence/db";

export function DrillPage() {
  // Shuffle item order (interleaving) and each item's options (so the correct
  // answer is not always in the same position), fixed for the session.
  const [items] = useState(() =>
    shuffleItems(mixedDrills).map((drill) => ({
      ...drill,
      options: shuffleItems(drill.options),
    })),
  );
  const [pos, setPos] = useState(0);
  const [selected, setSelected] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [results, setResults] = useState<DrillResult[]>([]);

  if (items.length === 0) {
    return <div className="loading-state">No drills available.</div>;
  }

  if (pos >= items.length) {
    const summary = summarizeDrill(results);
    return (
      <section className="completion-page">
        <p className="eyebrow">Mixed drill complete</p>
        <h1>
          {summary.correct} / {summary.total} techniques chosen correctly.
        </h1>
        {summary.conceptsToRevisit.length > 0 ? (
          <>
            <p>Send these concepts back through a lesson or review:</p>
            <ul className="revisit-list">
              {summary.conceptsToRevisit.map((conceptId) => (
                <li key={conceptId}>
                  <Link to={`/learn/${conceptId}`}>
                    {getLesson(conceptId)?.title ?? conceptId}
                  </Link>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p>Clean run. You picked the right tool every time.</p>
        )}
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

  const item = items[pos];
  if (!item) {
    return null;
  }

  const drill = item;
  const passed = submitted && selected === drill.correctAnswer;
  const isLast = pos === items.length - 1;

  async function submit() {
    if (!selected || submitted) return;
    setSubmitted(true);
    const itemPassed = selected === drill.correctAnswer;
    setResults((current) => [
      ...current,
      { conceptId: drill.conceptId, passed: itemPassed },
    ]);
    await recordAttempt({
      id: crypto.randomUUID(),
      conceptId: drill.conceptId,
      stepId: drill.id,
      answer: selected,
      outcome: itemPassed ? "correct" : "incorrect",
      assistanceLevel: "independent",
      submittedAt: new Date().toISOString(),
    });
  }

  function next() {
    setSelected("");
    setSubmitted(false);
    setPos(pos + 1);
  }

  return (
    <div className="lesson-page">
      <header className="lesson-header">
        <div>
          <p className="eyebrow">Mixed drill · which tool applies?</p>
          <h1>Pick the technique that fits</h1>
        </div>
        <div className="lesson-header__progress">
          <span>
            {pos + 1} / {items.length}
          </span>
          <div className="progress-track" aria-hidden="true">
            <span style={{ width: `${((pos + 1) / items.length) * 100}%` }} />
          </div>
        </div>
      </header>

      <section className="lesson-card">
        <div className="lesson-card__prompt">
          <p className="eyebrow">Scenario</p>
          <h2>{drill.prompt}</h2>
          {drill.code ? (
            <pre className="code-block">
              <code>{drill.code}</code>
            </pre>
          ) : null}
        </div>

        <div className="lesson-card__response">
          <div className="choice-list">
            {drill.options.map((option) => (
              <label key={option.value} className="choice">
                <input
                  type="radio"
                  name={drill.id}
                  value={option.value}
                  checked={selected === option.value}
                  disabled={submitted}
                  onChange={(event) => setSelected(event.target.value)}
                />
                <span>{option.label}</span>
              </label>
            ))}
          </div>

          {submitted ? (
            <div
              className={`feedback ${passed ? "is-success" : "is-error"}`}
              aria-live="polite"
            >
              <strong>{passed ? "Right tool" : "Not the best fit"}</strong>
              <p>{drill.rationale}</p>
            </div>
          ) : null}

          <footer className="lesson-actions">
            <span className="lesson-actions__help" />
            {submitted ? (
              <button
                className="button button--primary"
                type="button"
                onClick={next}
              >
                {isLast ? "See results" : "Next scenario"}
              </button>
            ) : (
              <button
                className="button button--primary"
                type="button"
                disabled={!selected}
                onClick={() => void submit()}
              >
                Lock in answer
              </button>
            )}
          </footer>
        </div>
      </section>
    </div>
  );
}
