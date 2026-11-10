import { useEffect, useRef, useState } from "react";

const SUPPORT_LABELS = Object.freeze({
  high: "High support",
  guided: "Guided",
  reduced: "Reduced support",
  minimal: "Minimal support",
});

const DIMENSION_LABELS = Object.freeze({
  identify: "Identify",
  explain: "Explain",
  correct: "Correct",
});

export default function InstructionalChallengeScreen({
  challenge,
  challengeNumber,
  totalChallenges,
  visibleHintCount,
  onRevealHint,
  onEvaluate,
  onContinue,
}) {
  const formRef = useRef(null);
  const [answers, setAnswers] = useState({});
  const [evaluation, setEvaluation] = useState(null);
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setAnswers({});
    setEvaluation(null);
    setSubmitError("");
    setIsSubmitting(false);
  }, [challenge.id]);

  const isCorrect = Boolean(evaluation?.correct);
  const canRevealHint = visibleHintCount < challenge.hints.length && !isCorrect;

  function chooseAnswer(dimension, choiceId) {
    setAnswers((current) => ({ ...current, [dimension]: choiceId }));
    setSubmitError("");
    if (evaluation && !evaluation.correct) {
      setEvaluation(null);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const isComplete = challenge.components.every(
      (component) => answers[component.dimension],
    );
    if (!isComplete) {
      setSubmitError("Complete every response before checking your diagnosis.");
      const firstMissingComponent = challenge.components.find(
        (component) => !answers[component.dimension],
      );
      formRef.current
        ?.querySelector(`input[name="${challenge.id}-${firstMissingComponent.dimension}"]`)
        ?.focus();
      return;
    }

    setIsSubmitting(true);
    setSubmitError("");
    try {
      const result = await onEvaluate(
        challenge.components.map((component) => ({
          dimension: component.dimension,
          choice_id: answers[component.dimension],
        })),
      );
      setEvaluation(result);
    } catch (error) {
      setSubmitError(error.message || "Your response could not be checked. Try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="challenge-layout" aria-labelledby="challenge-title">
      <div className="challenge-heading">
        <div>
          <p className="eyebrow">Guided practice · Challenge {challengeNumber} of {totalChallenges}</p>
          <h1 id="challenge-title">{challenge.title}</h1>
        </div>
        <span className={`support-badge support-${challenge.support_level}`}>
          {SUPPORT_LABELS[challenge.support_level]}
        </span>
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
            {challenge.trace_prompt}
          </p>
        </article>

        <form
          className="question-card assessment-form"
          aria-describedby={submitError ? "instruction-error" : undefined}
          onSubmit={handleSubmit}
          noValidate
          ref={formRef}
        >
          {challenge.components.map((component) => {
            const componentResult = evaluation?.components.find(
              (item) => item.dimension === component.dimension,
            );
            return (
              <fieldset className="response-component" key={component.dimension} disabled={isCorrect || isSubmitting}>
                <legend>
                  {challenge.components.length > 1 && (
                    <span className="component-label">{DIMENSION_LABELS[component.dimension]}</span>
                  )}
                  {component.prompt}
                </legend>
                <div className="choice-list">
                  {component.choices.map((choice) => (
                    <label className={`choice ${answers[component.dimension] === choice.id ? "is-selected" : ""}`} key={choice.id}>
                      <input
                        type="radio"
                        name={`${challenge.id}-${component.dimension}`}
                        value={choice.id}
                        checked={answers[component.dimension] === choice.id}
                        aria-invalid={submitError && !answers[component.dimension] ? "true" : undefined}
                        onChange={() => chooseAnswer(component.dimension, choice.id)}
                      />
                      <span>{choice.label}</span>
                    </label>
                  ))}
                </div>
                {componentResult && !componentResult.correct && (
                  <p className="component-feedback" role="status">{componentResult.feedback}</p>
                )}
              </fieldset>
            );
          })}

          {submitError && <p className="inline-error" id="instruction-error" role="alert">{submitError}</p>}

          {!isCorrect && (
            <div className="response-actions">
              <button className="button button-primary" type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Checking…" : evaluation ? "Check revised answer" : "Check answer"}
              </button>
              {canRevealHint && (
                <button className="hint-button" type="button" onClick={() => onRevealHint(visibleHintCount + 1)}>
                  Reveal hint {visibleHintCount + 1}
                </button>
              )}
            </div>
          )}

          {visibleHintCount > 0 && (
            <aside className="hints" aria-label="Revealed hints" aria-live="polite">
              {challenge.hints.slice(0, visibleHintCount).map((hint, index) => (
                <div className="hint" key={hint}>
                  <span>Hint {index + 1}</span>
                  <p>{hint}</p>
                </div>
              ))}
            </aside>
          )}

          {isCorrect && (
            <div className="explanation" role="status">
              <p className="card-kicker">Why this happens</p>
              <h2>Connect the behavior to the correction</h2>
              <p>{evaluation.explanation}</p>
              <button className="button button-primary" type="button" onClick={onContinue}>
                {challengeNumber === totalChallenges ? "Continue to post-assessment" : "Next challenge"}
                <span aria-hidden="true">→</span>
              </button>
            </div>
          )}
        </form>
      </div>
    </section>
  );
}
