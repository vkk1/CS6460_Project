import { useReducer } from "react";
import AssessmentScreen from "./components/AssessmentScreen.jsx";
import InstructionalChallengeScreen from "./components/InstructionalChallengeScreen.jsx";
import {
  evaluateAssessment,
  evaluateInstructionalChallenge,
  fetchAssessment,
  fetchInstructionalChallenge,
} from "./services/api.js";
import {
  createInitialSessionState,
  SESSION_ACTIONS,
  SESSION_STAGES,
  sessionReducer,
} from "./state/sessionReducer.js";

const TOTAL_CHALLENGES = 4;

const PROGRESS_STAGES = [
  [SESSION_STAGES.WELCOME, "Welcome"],
  [SESSION_STAGES.PRE_ASSESSMENT, "Pre-check"],
  [SESSION_STAGES.INSTRUCTION, "Practice"],
  [SESSION_STAGES.POST_ASSESSMENT, "Post-check"],
  [SESSION_STAGES.RESULTS, "Finish"],
];

function Progress({ stage }) {
  const currentIndex = Math.max(
    0,
    PROGRESS_STAGES.findIndex(([stageName]) => stageName === stage),
  );

  return (
    <nav className="progress" aria-label="Learning experience progress">
      {PROGRESS_STAGES.map(([stageName, label], index) => (
        <span
          className={index === currentIndex ? "is-current" : index < currentIndex ? "is-done" : ""}
          key={stageName}
        >
          <span className="progress-number">{index + 1}</span>
          {label}
        </span>
      ))}
    </nav>
  );
}

function Welcome({ onStart }) {
  return (
    <section className="welcome-panel" aria-labelledby="welcome-title">
      <div className="welcome-copy">
        <p className="eyebrow">Interactive Python debugging practice</p>
        <h1 id="welcome-title">Learn to read what Python is really doing.</h1>
        <p className="lede">
          DebugLab helps learners with introductory Python knowledge identify
          syntax, runtime, and logical errors by tracing short programs and
          connecting each problem to an appropriate correction.
        </p>

        <div className="welcome-actions">
          <button className="button button-primary" type="button" onClick={onStart}>
            Begin pre-assessment
            <span aria-hidden="true">→</span>
          </button>
          <span className="time-note">About 15–20 minutes</span>
        </div>
      </div>

      <aside className="learning-card" aria-labelledby="experience-title">
        <p className="card-kicker">Your learning path</p>
        <h2 id="experience-title">Assess, practice, apply</h2>
        <ol className="learning-steps">
          <li><span>01</span>Check your starting debugging skills</li>
          <li><span>02</span>Practice with four guided challenges</li>
          <li><span>03</span>Apply the strategies to new problems</li>
        </ol>
      </aside>
    </section>
  );
}

function LoadingPanel() {
  return (
    <section className="center-panel" aria-live="polite" aria-busy="true">
      <span className="loader" aria-hidden="true" />
      <h1>Preparing your next step</h1>
      <p>Loading the programs and response choices…</p>
    </section>
  );
}

function ErrorPanel({ message, onRetry, onBack }) {
  return (
    <section className="center-panel error-panel" role="alert">
      <span className="status-icon" aria-hidden="true">!</span>
      <p className="eyebrow">Connection problem</p>
      <h1>We couldn’t load this step.</h1>
      <p>{message}</p>
      <div className="button-row">
        <button className="button button-primary" type="button" onClick={onRetry}>Try again</button>
        <button className="button button-secondary" type="button" onClick={onBack}>Back to welcome</button>
      </div>
    </section>
  );
}

function FlowCheckpoint({ onRestart }) {
  return (
    <section className="completion-panel" aria-labelledby="checkpoint-title">
      <div className="completion-mark" aria-hidden="true">✓</div>
      <p className="eyebrow">Learning sequence complete</p>
      <h1 id="checkpoint-title">You completed every debugging problem.</h1>
      <p>
        Your pre- and post-assessment scores are ready. The detailed results and
        reflection experience will be added in the next implementation steps.
      </p>
      <button className="button button-secondary" type="button" onClick={onRestart}>
        Restart DebugLab
      </button>
    </section>
  );
}

function assessmentResponses(questions, answers) {
  return questions.map((question) => ({
    question_id: question.id,
    answers: question.components.map((component) => ({
      dimension: component.dimension,
      choice_id: answers[question.id][component.dimension],
    })),
  }));
}

function App() {
  const [session, dispatch] = useReducer(
    sessionReducer,
    undefined,
    createInitialSessionState,
  );

  function failRequest(error) {
    dispatch({
      type: SESSION_ACTIONS.REQUEST_FAILED,
      error: error.message || "DebugLab could not complete that request. Try again.",
    });
  }

  async function loadAssessment(phase) {
    dispatch({
      type: SESSION_ACTIONS.REQUEST_STARTED,
      target: { kind: "assessment-load", phase },
    });
    try {
      const questions = await fetchAssessment(phase);
      dispatch({ type: SESSION_ACTIONS.ASSESSMENT_LOADED, phase, questions });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      failRequest(error);
    }
  }

  async function loadInstructionalChallenge(challengeId) {
    dispatch({
      type: SESSION_ACTIONS.REQUEST_STARTED,
      target: { kind: "instruction-load", challengeId },
    });
    try {
      const challenge = await fetchInstructionalChallenge(challengeId);
      dispatch({ type: SESSION_ACTIONS.INSTRUCTIONAL_CHALLENGE_LOADED, challenge });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      failRequest(error);
    }
  }

  async function completeAssessment(phase, responses) {
    dispatch({
      type: SESSION_ACTIONS.REQUEST_STARTED,
      target: { kind: "assessment-submit", phase },
    });
    try {
      const result = await evaluateAssessment(phase, responses);
      dispatch({
        type: SESSION_ACTIONS.ASSESSMENT_COMPLETED,
        phase,
        score: result.score,
        nextStage: phase === "post" ? SESSION_STAGES.RESULTS : undefined,
      });

      if (phase === "pre") {
        await loadInstructionalChallenge(1);
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    } catch (error) {
      failRequest(error);
    }
  }

  async function evaluateInstruction(challengeId, answers) {
    const result = await evaluateInstructionalChallenge(challengeId, answers);
    dispatch({
      type: SESSION_ACTIONS.INSTRUCTIONAL_ATTEMPT_RECORDED,
      challengeId,
    });
    return result;
  }

  async function continueFromChallenge(challengeId) {
    dispatch({
      type: SESSION_ACTIONS.INSTRUCTIONAL_CHALLENGE_COMPLETED,
      challengeId,
    });

    if (challengeId < TOTAL_CHALLENGES) {
      dispatch({
        type: SESSION_ACTIONS.ITEM_INDEX_CHANGED,
        section: "instruction",
        index: challengeId,
      });
      await loadInstructionalChallenge(challengeId + 1);
    } else {
      await loadAssessment("post");
    }
  }

  function retryLastRequest() {
    const target = session.request.target;
    if (target?.kind === "assessment-load") {
      loadAssessment(target.phase);
    } else if (target?.kind === "instruction-load") {
      loadInstructionalChallenge(target.challengeId);
    } else if (target?.kind === "assessment-submit") {
      completeAssessment(
        target.phase,
        assessmentResponses(
          session.content.assessments[target.phase],
          session.assessmentAnswers[target.phase],
        ),
      );
    }
  }

  const challengeNumber = session.itemIndex.instruction + 1;
  const currentChallenge = session.content.instructionalChallenges[challengeNumber];

  return (
    <div className="site-frame">
      <header className="site-header">
        <a
          className="brand"
          href="#main-content"
          aria-label="Return to DebugLab welcome screen"
          onClick={() => dispatch({ type: SESSION_ACTIONS.RETURN_TO_WELCOME })}
        >
          <span className="brand-mark" aria-hidden="true">&gt;_</span>
          <span>DebugLab</span>
        </a>
        <Progress stage={session.stage} />
      </header>

      <main id="main-content" className="app-shell">
        {session.stage === SESSION_STAGES.WELCOME && <Welcome onStart={() => loadAssessment("pre")} />}
        {session.stage === SESSION_STAGES.LOADING && <LoadingPanel />}
        {session.stage === SESSION_STAGES.ERROR && (
          <ErrorPanel
            message={session.request.error}
            onRetry={retryLastRequest}
            onBack={() => dispatch({ type: SESSION_ACTIONS.RETURN_TO_WELCOME })}
          />
        )}
        {session.stage === SESSION_STAGES.PRE_ASSESSMENT && (
          <AssessmentScreen
            phase="pre"
            questions={session.content.assessments.pre}
            currentIndex={session.itemIndex.pre}
            answers={session.assessmentAnswers.pre}
            onAnswer={(questionId, dimension, choiceId) => dispatch({ type: SESSION_ACTIONS.ASSESSMENT_ANSWER_SAVED, phase: "pre", questionId, dimension, choiceId })}
            onIndexChange={(index) => dispatch({ type: SESSION_ACTIONS.ITEM_INDEX_CHANGED, section: "pre", index })}
            onComplete={(responses) => completeAssessment("pre", responses)}
          />
        )}
        {session.stage === SESSION_STAGES.INSTRUCTION && currentChallenge && (
          <InstructionalChallengeScreen
            challenge={currentChallenge}
            challengeNumber={challengeNumber}
            totalChallenges={TOTAL_CHALLENGES}
            visibleHintCount={session.instruction.hintsUsed[currentChallenge.id] || 0}
            onRevealHint={(hintCount) => dispatch({ type: SESSION_ACTIONS.HINT_REVEALED, challengeId: currentChallenge.id, hintCount })}
            onEvaluate={(answers) => evaluateInstruction(currentChallenge.id, answers)}
            onContinue={() => continueFromChallenge(currentChallenge.id)}
          />
        )}
        {session.stage === SESSION_STAGES.POST_ASSESSMENT && (
          <AssessmentScreen
            phase="post"
            questions={session.content.assessments.post}
            currentIndex={session.itemIndex.post}
            answers={session.assessmentAnswers.post}
            onAnswer={(questionId, dimension, choiceId) => dispatch({ type: SESSION_ACTIONS.ASSESSMENT_ANSWER_SAVED, phase: "post", questionId, dimension, choiceId })}
            onIndexChange={(index) => dispatch({ type: SESSION_ACTIONS.ITEM_INDEX_CHANGED, section: "post", index })}
            onComplete={(responses) => completeAssessment("post", responses)}
          />
        )}
        {session.stage === SESSION_STAGES.RESULTS && (
          <FlowCheckpoint onRestart={() => dispatch({ type: SESSION_ACTIONS.SESSION_RESTARTED })} />
        )}
      </main>

      <footer className="site-footer">
        <span>Learn by tracing, testing, and revising.</span>
      </footer>
    </div>
  );
}

export default App;
