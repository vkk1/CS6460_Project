import { PROTOTYPE_STAGES } from "../data/challengeSchema.js";

export const SESSION_ACTIONS = Object.freeze({
  STAGE_CHANGED: "stage-changed",
  REQUEST_STARTED: "request-started",
  REQUEST_FAILED: "request-failed",
  PROTOTYPE_CHALLENGE_LOADED: "prototype-challenge-loaded",
  PROTOTYPE_COMPLETED: "prototype-completed",
  ASSESSMENT_LOADED: "assessment-loaded",
  ASSESSMENT_ANSWER_SAVED: "assessment-answer-saved",
  ASSESSMENT_COMPLETED: "assessment-completed",
  ITEM_INDEX_CHANGED: "item-index-changed",
  INSTRUCTIONAL_CHALLENGE_LOADED: "instructional-challenge-loaded",
  INSTRUCTIONAL_ATTEMPT_RECORDED: "instructional-attempt-recorded",
  HINT_REVEALED: "hint-revealed",
  INSTRUCTIONAL_CHALLENGE_COMPLETED: "instructional-challenge-completed",
  REFLECTION_UPDATED: "reflection-updated",
  RETURN_TO_WELCOME: "return-to-welcome",
  SESSION_RESTARTED: "session-restarted",
});

export const SESSION_STAGES = Object.freeze({
  WELCOME: "welcome",
  PRE_ASSESSMENT: "pre-assessment",
  INSTRUCTION: "instruction",
  POST_ASSESSMENT: "post-assessment",
  RESULTS: "results",
  REFLECTION: "reflection",
  COMPLETE: "complete",
});

const ALLOWED_STAGE_TRANSITIONS = Object.freeze({
  [SESSION_STAGES.WELCOME]: [SESSION_STAGES.PRE_ASSESSMENT],
  [SESSION_STAGES.PRE_ASSESSMENT]: [SESSION_STAGES.INSTRUCTION],
  [SESSION_STAGES.INSTRUCTION]: [
    SESSION_STAGES.POST_ASSESSMENT,
    SESSION_STAGES.COMPLETE,
  ],
  [SESSION_STAGES.POST_ASSESSMENT]: [SESSION_STAGES.RESULTS],
  [SESSION_STAGES.RESULTS]: [SESSION_STAGES.REFLECTION],
  [SESSION_STAGES.REFLECTION]: [SESSION_STAGES.COMPLETE],
  [SESSION_STAGES.COMPLETE]: [],
});

export function createInitialSessionState() {
  return {
    stage: PROTOTYPE_STAGES.WELCOME,
    request: {
      status: "idle",
      error: "",
    },
    content: {
      prototypeChallenge: null,
      assessments: {
        pre: [],
        post: [],
      },
      instructionalChallenges: {},
    },
    itemIndex: {
      pre: 0,
      instruction: 0,
      post: 0,
    },
    assessmentAnswers: {
      pre: {},
      post: {},
    },
    scores: {
      pre: null,
      post: null,
    },
    instruction: {
      attempts: {},
      hintsUsed: {},
      completedChallengeIds: [],
    },
    reflection: "",
    prototypeSummary: {
      attempts: 0,
      hintsUsed: 0,
    },
  };
}

function updateNestedRecord(record, key, value) {
  return { ...record, [key]: value };
}

export function sessionReducer(state, action) {
  switch (action.type) {
    case SESSION_ACTIONS.STAGE_CHANGED:
      return ALLOWED_STAGE_TRANSITIONS[state.stage]?.includes(action.stage)
        ? {
            ...state,
            stage: action.stage,
            request: { status: "idle", error: "" },
          }
        : state;

    case SESSION_ACTIONS.REQUEST_STARTED:
      return {
        ...state,
        stage: PROTOTYPE_STAGES.LOADING,
        request: { status: "loading", error: "" },
      };

    case SESSION_ACTIONS.REQUEST_FAILED:
      return {
        ...state,
        stage: PROTOTYPE_STAGES.ERROR,
        request: { status: "error", error: action.error },
      };

    case SESSION_ACTIONS.PROTOTYPE_CHALLENGE_LOADED:
      return {
        ...state,
        stage: PROTOTYPE_STAGES.INSTRUCTION,
        request: { status: "idle", error: "" },
        content: {
          ...state.content,
          prototypeChallenge: action.challenge,
        },
      };

    case SESSION_ACTIONS.PROTOTYPE_COMPLETED:
      return {
        ...state,
        stage: PROTOTYPE_STAGES.COMPLETE,
        prototypeSummary: action.summary,
      };

    case SESSION_ACTIONS.ASSESSMENT_LOADED:
      return {
        ...state,
        request: { status: "idle", error: "" },
        content: {
          ...state.content,
          assessments: updateNestedRecord(
            state.content.assessments,
            action.phase,
            action.questions,
          ),
        },
      };

    case SESSION_ACTIONS.ASSESSMENT_ANSWER_SAVED: {
      const phaseAnswers = state.assessmentAnswers[action.phase];
      const questionAnswers = phaseAnswers[action.questionId] || {};
      return {
        ...state,
        assessmentAnswers: updateNestedRecord(
          state.assessmentAnswers,
          action.phase,
          updateNestedRecord(
            phaseAnswers,
            action.questionId,
            updateNestedRecord(questionAnswers, action.dimension, action.choiceId),
          ),
        ),
      };
    }

    case SESSION_ACTIONS.ASSESSMENT_COMPLETED:
      return {
        ...state,
        scores: updateNestedRecord(state.scores, action.phase, action.score),
      };

    case SESSION_ACTIONS.ITEM_INDEX_CHANGED:
      return {
        ...state,
        itemIndex: updateNestedRecord(state.itemIndex, action.section, action.index),
      };

    case SESSION_ACTIONS.INSTRUCTIONAL_CHALLENGE_LOADED:
      return {
        ...state,
        request: { status: "idle", error: "" },
        content: {
          ...state.content,
          instructionalChallenges: updateNestedRecord(
            state.content.instructionalChallenges,
            action.challenge.id,
            action.challenge,
          ),
        },
      };

    case SESSION_ACTIONS.INSTRUCTIONAL_ATTEMPT_RECORDED: {
      const currentAttempts = state.instruction.attempts[action.challengeId] || 0;
      return {
        ...state,
        instruction: {
          ...state.instruction,
          attempts: updateNestedRecord(
            state.instruction.attempts,
            action.challengeId,
            currentAttempts + 1,
          ),
        },
      };
    }

    case SESSION_ACTIONS.HINT_REVEALED: {
      const currentHints = state.instruction.hintsUsed[action.challengeId] || 0;
      return {
        ...state,
        instruction: {
          ...state.instruction,
          hintsUsed: updateNestedRecord(
            state.instruction.hintsUsed,
            action.challengeId,
            Math.max(currentHints, action.hintCount),
          ),
        },
      };
    }

    case SESSION_ACTIONS.INSTRUCTIONAL_CHALLENGE_COMPLETED:
      return state.instruction.completedChallengeIds.includes(action.challengeId)
        ? state
        : {
            ...state,
            instruction: {
              ...state.instruction,
              completedChallengeIds: [
                ...state.instruction.completedChallengeIds,
                action.challengeId,
              ],
            },
          };

    case SESSION_ACTIONS.REFLECTION_UPDATED:
      return { ...state, reflection: action.response };

    case SESSION_ACTIONS.RETURN_TO_WELCOME:
    case SESSION_ACTIONS.SESSION_RESTARTED:
      return createInitialSessionState();

    default:
      return state;
  }
}
