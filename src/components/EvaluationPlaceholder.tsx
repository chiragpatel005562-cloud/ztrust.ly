export function EvaluationPlaceholder() {
  return (
    <main className="reserved-page">
      <div className="reserved-mark" aria-hidden="true">03</div>
      <p className="eyebrow">Evaluation workspace</p>
      <h1>Evaluation is reserved</h1>
      <p className="reserved-copy">
        The evaluation runner is preserved separately for the next stage. This space will compare the drafted scenarios without changing customer or reviewer flows.
      </p>
      <span className="status-chip">Coming next</span>
    </main>
  );
}
