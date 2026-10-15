import { LEARNING_STAGES } from "./data/challengeSchema.js";

function App() {
  return (
    <main className="app-shell">
      <section className="foundation-card" aria-labelledby="app-title">
        <p className="eyebrow">Python debugging practice</p>
        <h1 id="app-title">DebugLab</h1>
        <p>
          The project foundation is ready. The next implementation step will add
          the first complete debugging interaction.
        </p>
        <p className="status" role="status">
          Current foundation: {LEARNING_STAGES.length} learning stages modeled.
        </p>
      </section>
    </main>
  );
}

export default App;
