import { useRef, useState } from "react";

export default function ReflectionScreen({ response, onChange, onComplete }) {
  const responseRef = useRef(null);
  const [validationError, setValidationError] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    if (!response.trim()) {
      setValidationError("Write a short reflection before finishing.");
      responseRef.current?.focus();
      return;
    }
    onComplete();
  }

  function handleChange(event) {
    setValidationError("");
    onChange(event.target.value);
  }

  return (
    <section className="reflection-panel" aria-labelledby="reflection-title">
      <div className="reflection-copy">
        <p className="eyebrow">One final step</p>
        <h1 id="reflection-title">Reflect on your debugging process.</h1>
        <p className="lede">
          Naming a useful strategy makes it easier to apply that strategy to a
          future program.
        </p>
      </div>

      <form className="reflection-card" onSubmit={handleSubmit} noValidate>
        <label htmlFor="reflection-response">
          What debugging strategy did you find most useful during this activity?
        </label>
        <p id="reflection-help">A sentence or two is enough. Your response is not stored permanently.</p>
        <textarea
          id="reflection-response"
          value={response}
          onChange={handleChange}
          aria-describedby={`reflection-help${validationError ? " reflection-error" : ""}`}
          aria-invalid={validationError ? "true" : undefined}
          ref={responseRef}
          required
          rows="6"
          maxLength="1000"
        />
        <div className="reflection-meta">
          <span>{response.length} / 1000</span>
        </div>
        {validationError && <p className="inline-error" id="reflection-error" role="alert">{validationError}</p>}
        <button className="button button-primary" type="submit">Finish DebugLab</button>
      </form>
    </section>
  );
}
