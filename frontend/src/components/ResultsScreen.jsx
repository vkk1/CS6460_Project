function formatChange(change) {
  return change > 0 ? `+${change}` : String(change);
}

function resultMessage(change) {
  if (change > 0) {
    return "Your post-assessment score increased. The debugging strategies you practiced helped you solve new problems.";
  }
  if (change === 0) {
    return "Your scores stayed consistent. Reflect on which strategy could help you reason more confidently next time.";
  }
  return "Your post-assessment score was lower this time. That is useful evidence—reflect on which strategy you want to practice again.";
}

export default function ResultsScreen({ preScore, postScore, onContinue }) {
  const change = postScore - preScore;

  return (
    <section className="results-panel" aria-labelledby="results-title">
      <div className="results-copy">
        <p className="eyebrow">Your results</p>
        <h1 id="results-title">See what changed.</h1>
        <p className="lede">{resultMessage(change)}</p>
      </div>

      <dl className="score-grid" aria-label="Assessment score comparison">
        <div>
          <dt>Pre-assessment</dt>
          <dd><strong>{preScore}</strong><span>/ 9</span></dd>
        </div>
        <div>
          <dt>Post-assessment</dt>
          <dd><strong>{postScore}</strong><span>/ 9</span></dd>
        </div>
        <div className={`score-change ${change > 0 ? "is-positive" : change < 0 ? "is-negative" : ""}`}>
          <dt>Change</dt>
          <dd><strong>{formatChange(change)}</strong><span>points</span></dd>
        </div>
      </dl>

      <div className="results-actions">
        <button className="button button-primary" type="button" onClick={onContinue}>
          Continue to reflection
          <span aria-hidden="true">→</span>
        </button>
      </div>
    </section>
  );
}

export { formatChange };
