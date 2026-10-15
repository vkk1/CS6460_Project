/**
 * @typedef {"syntax" | "runtime" | "logical"} ErrorCategory
 */

/**
 * @typedef {Object} AnswerChoice
 * @property {string} id - Stable value submitted to the API.
 * @property {string} label - Learner-facing answer text.
 */

/**
 * @typedef {Object} DebuggingChallenge
 * @property {number} id
 * @property {string} title
 * @property {ErrorCategory} category
 * @property {string} code
 * @property {string} prompt
 * @property {AnswerChoice[]} choices
 * @property {string[]} hints
 * @property {string} explanation
 * @property {number} scaffoldLevel - 1 is least support; 4 is most support.
 */

export const LEARNING_STAGES = Object.freeze([
  "welcome",
  "pre-assessment",
  "instruction",
  "post-assessment",
  "results",
  "reflection",
]);
