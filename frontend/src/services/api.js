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

async function parseResponse(response) {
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

  return parseResponse(response);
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

  return parseResponse(response);
}

export async function fetchInstructionalChallenge(challengeId, options = {}) {
  const response = await fetch(`/api/instructional-challenges/${challengeId}`, {
    headers: DEFAULT_HEADERS,
    signal: options.signal,
  });

  return parseResponse(response);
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

  return parseResponse(response);
}
