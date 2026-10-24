import { useReducer, useState } from "react";
import { PROTOTYPE_STAGES } from "./data/challengeSchema.js";
import { evaluateChallenge, fetchChallenge } from "./services/api.js";
import {
  createInitialSessionState,
  SESSION_ACTIONS,
  sessionReducer,
} from "./state/sessionReducer.js";

const CHALLENGE_ID = 1;

function Progress({ stage }) {
  const isChallenge = stage === PROTOTYPE_STAGES.INSTRUCTION;
  const isComplete = stage === PROTOTYPE_STAGES.COMPLETE;

  return (
    <nav className="progress" aria-label="Prototype progress">
      <span className={!isChallenge && !isComplete ? "is-current" : "is-done"}>
        <span className="progress-number">1</span>
        Welcome
      </span>
      <span className={isChallenge ? "is-current" : isComplete ? "is-done" : ""}>
        <span className="progress-number">2</span>
        Debug
      </span>
      <span className={isComplete ? "is-current" : ""}>
        <span className="progress-number">3</span>
        Complete
      </span>
    </nav>
  );
}

function Welcome({ onStart }) {
  return (
    <section className="welcome-panel" aria-labelledby="welcome-title">
      <div className="welcome-copy">
        <p className="eyebrow">Milestone 1 prototype</p>
        <h1 id="welcome-title">Learn to read what Python is really doing.</h1>
        <p className="lede">
          DebugLab helps you diagnose short Python programs by tracing their
          behavior, testing an explanation, and learning from focused feedback.
        </p>

        <div className="welcome-actions">
          <button className="button button-primary" type="button" onClick={onStart}>
            Start debugging
            <span aria-hidden="true">→</span>
          </button>
          <span className="time-note">About 2–3 minutes</span>
        </div>
      </div>

      <aside className="learning-card" aria-labelledby="practice-title">
        <p className="card-kicker">In this prototype</p>
        <h2 id="practice-title">Practice the debugging loop</h2>
        <ol className="learning-steps">
          <li><span>01</span>Identify what goes wrong</li>
          <li><span>02</span>Explain why it happens</li>
          <li><span>03</span>Connect the cause to a correction</li>
        </ol>
      </aside>
    </section>
  );
}

function LoadingPanel() {
  return (
    <section className="center-panel" aria-live="polite" aria-busy="true">
      <span className="loader" aria-hidden="true" />
      <h1>Preparing your challenge</h1>
      <p>Loading the program and its debugging choices…</p>
    </section>
  );
}

function ErrorPanel({ message, onRetry, onBack }) {
  return (
    <section className="center-panel error-panel" role="alert">
      <span className="status-icon" aria-hidden="true">!</span>
      <p className="eyebrow">Connection problem</p>
      <h1>We couldn’t load the challenge.</h1>
      <p>{message}</p>
      <div className="button-row">
        <button className="button button-primary" type="button" onClick={onRetry}>
          Try again
        </button>
        <button className="button button-secondary" type="button" onClick={onBack}>
          Back to welcome
        </button>
      </div>
    </section>
  );
}

function Challenge({ challenge, onComplete }) {
  const [selectedChoice, setSelectedChoice] = useState("");
  const [evaluation, setEvaluation] = useState(null);
  const [attempts, setAttempts] = useState(0);
  const [visibleHintCount, setVisibleHintCount] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const isCorrect = Boolean(evaluation?.correct);
  const canRevealHint = visibleHintCount < challenge.hints.length && !isCorrect;

  async function handleSubmit(event) {
    event.preventDefault();

    if (!selectedChoice) {
      setSubmitError("Choose an answer before submitting.");
      return;
    }

    setIsSubmitting(true);
    setSubmitError("");

    try {
      const result = await evaluateChallenge(challenge.id, selectedChoice);
      setAttempts((current) => current + 1);
      setEvaluation(result);
    } catch (error) {
      setSubmitError(error.message || "Your answer could not be checked. Try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleChoiceChange(event) {
    setSelectedChoice(event.target.value);
    setSubmitError("");
    if (evaluation && !evaluation.correct) {
      setEvaluation(null);
    }
  }

  function revealHint() {
    setVisibleHintCount((current) => Math.min(current + 1, challenge.hints.length));
  }

  return (
    <section className="challenge-layout" aria-labelledby="challenge-title">
      <div className="challenge-heading">
        <div>
          <p className="eyebrow">Guided challenge · 1 of 1</p>
          <h1 id="challenge-title">{challenge.title}</h1>
        </div>
        <span className="support-badge">High support</span>
      </div>

      <div className="challenge-grid">
        <article className="code-card" aria-labelledby="program-label">
          <div className="code-toolbar">
            <span id="program-label">program.py</span>
            <span>Python</span>
          </div>
          <pre tabIndex="0"><code>{challenge.code}</code></pre>
          <p className="trace-prompt">
            <span aria-hidden="true">↳</span>
            Trace the program from the first iteration to the last.
          </p>
        </article>

        <form className="question-card" onSubmit={handleSubmit} noValidate>
          <fieldset disabled={isCorrect || isSubmitting}>
            <legend>{challenge.prompt}</legend>
            <div className="choice-list">
              {challenge.choices.map((choice, index) => (
                <label
                  className={`choice ${selectedChoice === choice.id ? "is-selected" : ""}`}
                  key={choice.id}
                >
                  <input
                    type="radio"
                    name="challenge-answer"
                    value={choice.id}
                    checked={selectedChoice === choice.id}
                    onChange={handleChoiceChange}
                  />
                  <span className="choice-letter" aria-hidden="true">
                    {String.fromCharCode(65 + index)}
                  </span>
                  <span>{choice.label}</span>
                </label>
              ))}
            </div>
          </fieldset>

          {submitError && (
            <p className="inline-error" role="alert">
              <span aria-hidden="true">!</span> {submitError}
            </p>
          )}

          {evaluation && (
            <div
              className={`feedback ${evaluation.correct ? "feedback-correct" : "feedback-guidance"}`}
              role="status"
              aria-live="polite"
            >
              <p className="feedback-label">
                <span aria-hidden="true">{evaluation.correct ? "✓" : "↺"}</span>
                {evaluation.correct ? "You found it" : "Use this evidence and retry"}
              </p>
              <p>{evaluation.feedback}</p>
            </div>
          )}

          {!isCorrect && (
            <div className="response-actions">
              <button className="button button-primary" type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Checking…" : attempts > 0 ? "Check another answer" : "Check answer"}
              </button>
              {canRevealHint && (
                <button className="hint-button" type="button" onClick={revealHint}>
                  Reveal hint {visibleHintCount + 1}
                </button>
              )}
            </div>
          )}

          {visibleHintCount > 0 && (
            <aside className="hints" aria-label="Revealed hints">
              {challenge.hints.slice(0, visibleHintCount).map((hint, index) => (
                <div className="hint" key={hint}>
                  <span>Hint {index + 1}</span>
                  <p>{hint}</p>
                </div>
              ))}
            </aside>
          )}

          {isCorrect && (
            <div className="explanation">
              <p className="card-kicker">Why this happens</p>
              <h2>Connect the trace to the error</h2>
              <p>{evaluation.explanation}</p>
              <button
                className="button button-primary"
                type="button"
                onClick={() => onComplete({ attempts, hintsUsed: visibleHintCount })}
              >
                Finish prototype
                <span aria-hidden="true">→</span>
              </button>
            </div>
          )}
        </form>
      </div>
    </section>
  );
}

function Completion({ summary, onRestart }) {
  return (
    <section className="completion-panel" aria-labelledby="completion-title">
      <div className="completion-mark" aria-hidden="true">✓</div>
      <p className="eyebrow">Prototype complete</p>
      <h1 id="completion-title">You debugged it.</h1>
      <p className="lede">
        You traced the loop, tested your diagnosis, and connected the runtime
        error to an appropriate correction.
      </p>

      <dl className="session-summary">
        <div><dt>Attempts</dt><dd>{summary.attempts}</dd></div>
        <div><dt>Hints used</dt><dd>{summary.hintsUsed}</dd></div>
        <div><dt>Challenge</dt><dd>1 of 1</dd></div>
      </dl>

      <button className="button button-secondary" type="button" onClick={onRestart}>
        Try the prototype again
      </button>
    </section>
  );
}

function App() {
  const [session, dispatch] = useReducer(
    sessionReducer,
    undefined,
    createInitialSessionState,
  );
  const { stage } = session;
  const challenge = session.content.prototypeChallenge;
  const loadError = session.request.error;
  const summary = session.prototypeSummary;

  async function loadChallenge() {
    dispatch({ type: SESSION_ACTIONS.REQUEST_STARTED });

    try {
      const nextChallenge = await fetchChallenge(CHALLENGE_ID);
      dispatch({
        type: SESSION_ACTIONS.PROTOTYPE_CHALLENGE_LOADED,
        challenge: nextChallenge,
      });
    } catch (error) {
      dispatch({
        type: SESSION_ACTIONS.REQUEST_FAILED,
        error: error.message || "Make sure the DebugLab API is running, then try again.",
      });
    }
  }

  function returnToWelcome() {
    dispatch({ type: SESSION_ACTIONS.RETURN_TO_WELCOME });
  }

  function finishPrototype(nextSummary) {
    dispatch({ type: SESSION_ACTIONS.PROTOTYPE_COMPLETED, summary: nextSummary });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="site-frame">
      <header className="site-header">
        <a
          className="brand"
          href="#main-content"
          aria-label="DebugLab home"
          onClick={returnToWelcome}
        >
          <span className="brand-mark" aria-hidden="true">&gt;_</span>
          <span>DebugLab</span>
        </a>
        <Progress stage={stage} />
      </header>

      <main id="main-content" className="app-shell">
        {stage === PROTOTYPE_STAGES.WELCOME && <Welcome onStart={loadChallenge} />}
        {stage === PROTOTYPE_STAGES.LOADING && <LoadingPanel />}
        {stage === PROTOTYPE_STAGES.ERROR && (
          <ErrorPanel message={loadError} onRetry={loadChallenge} onBack={returnToWelcome} />
        )}
        {stage === PROTOTYPE_STAGES.INSTRUCTION && challenge && (
          <Challenge challenge={challenge} onComplete={finishPrototype} />
        )}
        {stage === PROTOTYPE_STAGES.COMPLETE && (
          <Completion summary={summary} onRestart={loadChallenge} />
        )}
      </main>

      <footer className="site-footer">
        <span>Learn by tracing, testing, and revising.</span>
      </footer>
    </div>
  );
}

export default App;
