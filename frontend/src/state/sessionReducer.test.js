import { describe, expect, it } from "vitest";
import {
  createInitialSessionState,
  SESSION_ACTIONS,
  SESSION_STAGES,
  sessionReducer,
} from "./sessionReducer.js";

describe("sessionReducer", () => {
  it("creates the complete single-session state shape", () => {
    const state = createInitialSessionState();

    expect(state.stage).toBe(SESSION_STAGES.WELCOME);
    expect(state.assessmentAnswers).toEqual({ pre: {}, post: {} });
    expect(state.scores).toEqual({ pre: null, post: null });
    expect(state.instruction.completedChallengeIds).toEqual([]);
    expect(state.reflection).toBe("");
  });

  it("stores assessment answers without changing the prior state", () => {
    const original = createInitialSessionState();
    const updated = sessionReducer(original, {
      type: SESSION_ACTIONS.ASSESSMENT_ANSWER_SAVED,
      phase: "pre",
      questionId: "pre-1",
      dimension: "identify",
      choiceId: "missing-colon",
    });

    expect(original.assessmentAnswers.pre).toEqual({});
    expect(updated.assessmentAnswers.pre["pre-1"].identify).toBe("missing-colon");
  });

  it("allows only the required forward stage sequence", () => {
    const initial = createInitialSessionState();
    const skipped = sessionReducer(initial, {
      type: SESSION_ACTIONS.STAGE_CHANGED,
      stage: SESSION_STAGES.RESULTS,
    });
    const preAssessment = sessionReducer(initial, {
      type: SESSION_ACTIONS.STAGE_CHANGED,
      stage: SESSION_STAGES.PRE_ASSESSMENT,
    });

    expect(skipped).toBe(initial);
    expect(preAssessment.stage).toBe(SESSION_STAGES.PRE_ASSESSMENT);
  });

  it("tracks attempts and the highest revealed hint count", () => {
    let state = createInitialSessionState();
    state = sessionReducer(state, {
      type: SESSION_ACTIONS.INSTRUCTIONAL_ATTEMPT_RECORDED,
      challengeId: 2,
    });
    state = sessionReducer(state, {
      type: SESSION_ACTIONS.INSTRUCTIONAL_ATTEMPT_RECORDED,
      challengeId: 2,
    });
    state = sessionReducer(state, {
      type: SESSION_ACTIONS.HINT_REVEALED,
      challengeId: 2,
      hintCount: 2,
    });
    state = sessionReducer(state, {
      type: SESSION_ACTIONS.HINT_REVEALED,
      challengeId: 2,
      hintCount: 1,
    });

    expect(state.instruction.attempts[2]).toBe(2);
    expect(state.instruction.hintsUsed[2]).toBe(2);
  });

  it("keeps assessment scores independent from practice attempts and hints", () => {
    let state = {
      ...createInitialSessionState(),
      scores: { pre: 6, post: null },
    };

    state = sessionReducer(state, {
      type: SESSION_ACTIONS.INSTRUCTIONAL_ATTEMPT_RECORDED,
      challengeId: 1,
    });
    state = sessionReducer(state, {
      type: SESSION_ACTIONS.HINT_REVEALED,
      challengeId: 1,
      hintCount: 2,
    });
    state = sessionReducer(state, {
      type: SESSION_ACTIONS.ASSESSMENT_COMPLETED,
      phase: "post",
      score: 8,
      nextStage: SESSION_STAGES.RESULTS,
    });

    expect(state.scores).toEqual({ pre: 6, post: 8 });
    expect(state.instruction.attempts[1]).toBe(1);
    expect(state.instruction.hintsUsed[1]).toBe(2);
  });

  it("does not record a completed challenge twice", () => {
    const action = {
      type: SESSION_ACTIONS.INSTRUCTIONAL_CHALLENGE_COMPLETED,
      challengeId: 1,
    };
    const once = sessionReducer(createInitialSessionState(), action);
    const twice = sessionReducer(once, action);

    expect(twice.instruction.completedChallengeIds).toEqual([1]);
  });

  it("resets all learner data when returning to welcome", () => {
    const changed = {
      ...createInitialSessionState(),
      reflection: "Tracing values helped.",
      scores: { pre: 3, post: 8 },
    };

    const reset = sessionReducer(changed, {
      type: SESSION_ACTIONS.RETURN_TO_WELCOME,
    });

    expect(reset).toEqual(createInitialSessionState());
  });
});
