import { useRef, useState } from "react";

const PHASE_COPY = Object.freeze({
  pre: {
    eyebrow: "Baseline check",
    heading: "Pre-assessment",
    description: "Answer each part using your current debugging knowledge. Hints and answer feedback are intentionally unavailable during this check.",
  },
  post: {
    eyebrow: "Independent check",
    heading: "Post-assessment",
    description: "Apply what you practiced to three new programs. Your responses will be scored after the final question.",
  },
});

const DIMENSION_LABELS = Object.freeze({
  identify: "1. Identify the problem",
  explain: "2. Explain the behavior",
  correct: "3. Choose a correction",
});

function buildSubmission(questions, answers) {
  return questions.map((question) => ({
    question_id: question.id,
    answers: question.components.map((component) => ({
      dimension: component.dimension,
      choice_id: answers[question.id][component.dimension],
    })),
  }));
}

export default function AssessmentScreen({
  phase,
  questions,
  currentIndex,
  answers,
  onAnswer,
  onIndexChange,
  onComplete,
}) {
  const formRef = useRef(null);
  const [validationError, setValidationError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const question = questions[currentIndex];
  const phaseCopy = PHASE_COPY[phase];
  const questionAnswers = answers[question.id] || {};
  const isQuestionComplete = question.components.every(
    (component) => questionAnswers[component.dimension],
  );
  const isFirstQuestion = currentIndex === 0;
  const isLastQuestion = currentIndex === questions.length - 1;

  function handleAnswer(dimension, choiceId) {
    setValidationError("");
    onAnswer(question.id, dimension, choiceId);
  }

  async function handleContinue(event) {
    event.preventDefault();
    if (!isQuestionComplete) {
      setValidationError("Complete all three parts before continuing.");
      const firstMissingComponent = question.components.find(
        (component) => !questionAnswers[component.dimension],
      );
      formRef.current
        ?.querySelector(`input[name="${question.id}-${firstMissingComponent.dimension}"]`)
        ?.focus();
      return;
    }

    if (!isLastQuestion) {
      onIndexChange(currentIndex + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    setIsSubmitting(true);
    await onComplete(buildSubmission(questions, answers));
  }

  function handlePrevious() {
    setValidationError("");
    onIndexChange(currentIndex - 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <section className="challenge-layout" aria-labelledby="assessment-title">
      <div className="challenge-heading">
        <div>
          <p className="eyebrow">{phaseCopy.eyebrow} · Question {currentIndex + 1} of {questions.length}</p>
          <h1 id="assessment-title">{phaseCopy.heading}</h1>
          <p className="stage-description">{phaseCopy.description}</p>
        </div>
        <span className="support-badge assessment-badge">No hints</span>
      </div>

      <div className="challenge-grid">
        <article className="code-card" aria-labelledby="assessment-program-label">
          <div className="code-toolbar">
            <span id="assessment-program-label">{question.title}</span>
            <span>Python</span>
          </div>
          <pre tabIndex="0"><code>{question.code}</code></pre>
          <p className="trace-prompt">
            <span aria-hidden="true">↳</span>
            Trace the program before choosing your responses.
          </p>
        </article>

        <form
          className="question-card assessment-form compact-assessment-form"
          aria-describedby={validationError ? "assessment-error" : undefined}
          onSubmit={handleContinue}
          noValidate
          ref={formRef}
        >
          {question.components.map((component) => (
            <fieldset className="response-component" key={component.dimension} disabled={isSubmitting}>
              <legend>
                <span className="component-label">{DIMENSION_LABELS[component.dimension]}</span>
                {component.prompt}
              </legend>
              <div className="choice-list">
                {component.choices.map((choice) => (
                  <label
                    className={`choice ${questionAnswers[component.dimension] === choice.id ? "is-selected" : ""}`}
                    key={choice.id}
                  >
                    <input
                      type="radio"
                      name={`${question.id}-${component.dimension}`}
                      value={choice.id}
                      checked={questionAnswers[component.dimension] === choice.id}
                      aria-invalid={validationError && !questionAnswers[component.dimension] ? "true" : undefined}
                      onChange={() => handleAnswer(component.dimension, choice.id)}
                    />
                    <span>{choice.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          ))}

          {validationError && <p className="inline-error" id="assessment-error" role="alert">{validationError}</p>}

          <div className="response-actions">
            {!isFirstQuestion && (
              <button
                className="button button-secondary"
                type="button"
                disabled={isSubmitting}
                onClick={handlePrevious}
              >
                Previous question
              </button>
            )}
            <button className="button button-primary" type="submit" disabled={isSubmitting}>
              {isSubmitting
                ? "Submitting…"
                : isLastQuestion
                  ? `Finish ${phaseCopy.heading.toLowerCase()}`
                  : "Next question"}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
