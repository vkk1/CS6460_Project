const DEFAULT_HEADERS = {
  Accept: "application/json",
};

export class ApiError extends Error {
  constructor(message, status = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

const RESPONSE_DIMENSIONS = new Set(["identify", "explain", "correct"]);
const ERROR_CATEGORIES = new Set(["syntax", "runtime", "logical"]);
const SUPPORT_LEVELS = new Set(["high", "guided", "reduced", "minimal"]);
const EXPECTED_SCAFFOLD_LEVELS = Object.freeze({
  high: 4,
  guided: 3,
  reduced: 2,
  minimal: 1,
});

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function isChoice(value) {
  return isRecord(value) && isNonEmptyString(value.id) && isNonEmptyString(value.label);
}

function isLearnerComponent(value) {
  return (
    isRecord(value)
    && RESPONSE_DIMENSIONS.has(value.dimension)
    && isNonEmptyString(value.prompt)
    && Array.isArray(value.choices)
    && value.choices.length >= 2
    && value.choices.every(isChoice)
    && new Set(value.choices.map((choice) => choice.id)).size === value.choices.length
  );
}

function hasExpectedDimensions(components, expectedCount) {
  return (
    components.length === expectedCount
    && new Set(components.map((component) => component.dimension)).size === expectedCount
  );
}

function isAssessmentPayload(value, phase) {
  return (
    Array.isArray(value)
    && value.length === 3
    && new Set(value.map((question) => question?.id)).size === 3
    && value.every((question) => (
      isRecord(question)
      && isNonEmptyString(question.id)
      && question.phase === phase
      && isNonEmptyString(question.title)
      && isNonEmptyString(question.code)
      && Array.isArray(question.components)
      && question.components.every(isLearnerComponent)
      && hasExpectedDimensions(question.components, 3)
    ))
  );
}

function isAssessmentResult(value, phase) {
  return (
    isRecord(value)
    && value.phase === phase
    && Number.isInteger(value.score)
    && value.score >= 0
    && value.score <= 9
    && value.maximum_score === 9
    && Array.isArray(value.question_scores)
    && value.question_scores.length === 3
    && value.question_scores.every((item) => (
      isRecord(item)
      && isNonEmptyString(item.question_id)
      && Number.isInteger(item.points)
      && item.points >= 0
      && item.points <= 3
    ))
    && value.question_scores.reduce((total, item) => total + item.points, 0) === value.score
  );
}

function isInstructionalChallenge(value, challengeId) {
  return (
    isRecord(value)
    && value.id === challengeId
    && isNonEmptyString(value.title)
    && isNonEmptyString(value.code)
    && isNonEmptyString(value.trace_prompt)
    && Array.isArray(value.components)
    && value.components.length >= 1
    && value.components.length <= 3
    && value.components.every(isLearnerComponent)
    && new Set(value.components.map((component) => component.dimension)).size
      === value.components.length
    && Array.isArray(value.hints)
    && value.hints.length <= 2
    && value.hints.every(isNonEmptyString)
    && SUPPORT_LEVELS.has(value.support_level)
    && value.scaffold_level === EXPECTED_SCAFFOLD_LEVELS[value.support_level]
  );
}

function isInstructionalEvaluation(value, expectedDimensions) {
  if (
    !isRecord(value)
    || typeof value.correct !== "boolean"
    || !Array.isArray(value.components)
    || value.components.length !== expectedDimensions.length
  ) {
    return false;
  }

  const returnedDimensions = value.components.map((component) => component?.dimension);
  const componentsAreValid = value.components.every((component) => (
    isRecord(component)
    && expectedDimensions.includes(component.dimension)
    && typeof component.correct === "boolean"
    && isNonEmptyString(component.feedback)
  ));
  if (
    !componentsAreValid
    || new Set(returnedDimensions).size !== returnedDimensions.length
    || !expectedDimensions.every((dimension) => returnedDimensions.includes(dimension))
  ) {
    return false;
  }

  if (value.correct) {
    return (
      value.components.every((component) => component.correct)
      && isNonEmptyString(value.explanation)
      && ERROR_CATEGORIES.has(value.category)
    );
  }

  return value.components.some((component) => !component.correct)
    && value.explanation == null
    && value.category == null;
}

async function parseResponse(response, validatePayload = () => true) {
  let payload = null;

  try {
    payload = await response.json();
  } catch {
    // The fallback message below handles non-JSON server responses.
  }

  if (!response.ok) {
    throw new ApiError(
      payload?.detail || "DebugLab could not complete that request.",
      response.status,
    );
  }

  if (!validatePayload(payload)) {
    throw new ApiError(
      "DebugLab received an invalid response. Try again.",
      response.status,
    );
  }

  return payload;
}

export async function fetchChallenge(challengeId, options = {}) {
  const response = await fetch(`/api/challenges/${challengeId}`, {
    headers: DEFAULT_HEADERS,
    signal: options.signal,
  });

  return parseResponse(response);
}

export async function evaluateChallenge(challengeId, choiceId) {
  const response = await fetch(`/api/challenges/${challengeId}/evaluate`, {
    method: "POST",
    headers: {
      ...DEFAULT_HEADERS,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ choice_id: choiceId }),
  });

  return parseResponse(response);
}

export async function fetchAssessment(phase, options = {}) {
  const response = await fetch(`/api/assessments/${encodeURIComponent(phase)}`, {
    headers: DEFAULT_HEADERS,
    signal: options.signal,
  });

  return parseResponse(response, (payload) => isAssessmentPayload(payload, phase));
}

export async function evaluateAssessment(phase, responses) {
  const response = await fetch(
    `/api/assessments/${encodeURIComponent(phase)}/evaluate`,
    {
      method: "POST",
      headers: {
        ...DEFAULT_HEADERS,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ phase, responses }),
    },
  );

  return parseResponse(response, (payload) => isAssessmentResult(payload, phase));
}

export async function fetchInstructionalChallenge(challengeId, options = {}) {
  const response = await fetch(`/api/instructional-challenges/${challengeId}`, {
    headers: DEFAULT_HEADERS,
    signal: options.signal,
  });

  return parseResponse(
    response,
    (payload) => isInstructionalChallenge(payload, challengeId),
  );
}

export async function evaluateInstructionalChallenge(challengeId, answers) {
  const response = await fetch(`/api/instructional-challenges/${challengeId}/evaluate`, {
    method: "POST",
    headers: {
      ...DEFAULT_HEADERS,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ answers }),
  });

  const expectedDimensions = answers.map((answer) => answer.dimension);
  return parseResponse(
    response,
    (payload) => isInstructionalEvaluation(payload, expectedDimensions),
  );
}
