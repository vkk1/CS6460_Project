import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  ApiError,
  evaluateAssessment,
  evaluateInstructionalChallenge,
  fetchAssessment,
  fetchInstructionalChallenge,
} from "./api.js";

const dimensions = ["identify", "explain", "correct"];

function response(payload, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: vi.fn().mockResolvedValue(payload),
  };
}

function component(dimension) {
  return {
    dimension,
    prompt: `Choose the ${dimension} response.`,
    choices: [
      { id: `${dimension}-a`, label: "First choice" },
      { id: `${dimension}-b`, label: "Second choice" },
    ],
  };
}

function assessment(phase) {
  return [1, 2, 3].map((number) => ({
    id: `${phase}-${number}`,
    phase,
    title: `Question ${number}`,
    code: `value = ${number}`,
    components: dimensions.map(component),
  }));
}

function challenge() {
  return {
    id: 1,
    title: "Trace the values",
    code: "value = 1",
    trace_prompt: "Trace the program.",
    components: [component("identify")],
    hints: ["Start with the first line."],
    support_level: "high",
    scaffold_level: 4,
  };
}

describe("learner-path API response validation", () => {
  beforeEach(() => {
    globalThis.fetch = vi.fn();
  });

  it("accepts complete learner-safe assessment content", async () => {
    globalThis.fetch.mockResolvedValue(response(assessment("pre")));

    await expect(fetchAssessment("pre")).resolves.toHaveLength(3);
  });

  it("rejects malformed assessment content returned with HTTP 200", async () => {
    const malformed = assessment("pre");
    malformed[0].components = [];
    globalThis.fetch.mockResolvedValue(response(malformed));

    await expect(fetchAssessment("pre")).rejects.toMatchObject({
      name: "ApiError",
      message: "DebugLab received an invalid response. Try again.",
      status: 200,
    });
  });

  it("rejects assessment totals that disagree with question subtotals", async () => {
    globalThis.fetch.mockResolvedValue(response({
      phase: "pre",
      score: 9,
      maximum_score: 9,
      question_scores: [
        { question_id: "pre-1", points: 2 },
        { question_id: "pre-2", points: 2 },
        { question_id: "pre-3", points: 2 },
      ],
    }));

    await expect(evaluateAssessment("pre", [])).rejects.toBeInstanceOf(ApiError);
  });

  it("rejects an inconsistent instructional support profile", async () => {
    globalThis.fetch.mockResolvedValue(response({
      ...challenge(),
      scaffold_level: 1,
    }));

    await expect(fetchInstructionalChallenge(1)).rejects.toBeInstanceOf(ApiError);
  });

  it("requires a final explanation and category for a correct evaluation", async () => {
    globalThis.fetch.mockResolvedValue(response({
      correct: true,
      components: [
        { dimension: "identify", correct: true, feedback: "Supported." },
      ],
      explanation: null,
      category: null,
    }));

    await expect(evaluateInstructionalChallenge(1, [
      { dimension: "identify", choice_id: "identify-a" },
    ])).rejects.toBeInstanceOf(ApiError);
  });

  it("preserves server error details instead of treating them as shape errors", async () => {
    globalThis.fetch.mockResolvedValue(response({ detail: "Challenge not found" }, 404));

    await expect(fetchInstructionalChallenge(999)).rejects.toMatchObject({
      message: "Challenge not found",
      status: 404,
    });
  });
});
