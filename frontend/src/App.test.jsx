import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App.jsx";

const dimensions = ["identify", "explain", "correct"];

function assessmentQuestion(phase, number) {
  return {
    id: `${phase}-${number}`,
    phase,
    title: `${phase} program ${number}`,
    code: `value = ${number}`,
    components: dimensions.map((dimension) => ({
      dimension,
      prompt: `Choose the ${dimension} response.`,
      choices: [
        { id: `${dimension}-correct`, label: `Correct ${dimension} response` },
        { id: `${dimension}-wrong`, label: `Incorrect ${dimension} response` },
      ],
    })),
  };
}

const assessments = {
  pre: [1, 2, 3].map((number) => assessmentQuestion("pre", number)),
  post: [1, 2, 3].map((number) => assessmentQuestion("post", number)),
};

function instructionalChallenge(id) {
  const support = ["high", "guided", "reduced", "minimal"][id - 1];
  const hintCount = id < 3 ? 2 : 1;
  return {
    id,
    title: `Instructional challenge ${id}`,
    code: `value = ${id}`,
    trace_prompt: "Trace the program carefully.",
    components: dimensions.map((dimension) => ({
      dimension,
      prompt: `Select the ${dimension} response.`,
      choices: [
        { id: `${dimension}-correct`, label: `Correct ${dimension} choice` },
        { id: `${dimension}-wrong`, label: `Incorrect ${dimension} choice` },
      ],
    })),
    hints: Array.from({ length: hintCount }, (_, index) => `Challenge ${id} hint ${index + 1}`),
    support_level: support,
    scaffold_level: 5 - id,
  };
}

function jsonResponse(payload, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: vi.fn().mockResolvedValue(payload),
  };
}

function installSuccessfulApiMock() {
  globalThis.fetch = vi.fn(async (url, options = {}) => {
    const path = String(url);
    if (path === "/api/assessments/pre") return jsonResponse(assessments.pre);
    if (path === "/api/assessments/post") return jsonResponse(assessments.post);

    const challengeMatch = path.match(/^\/api\/instructional-challenges\/(\d+)$/);
    if (challengeMatch && !options.method) {
      return jsonResponse(instructionalChallenge(Number(challengeMatch[1])));
    }

    if (path.includes("/api/assessments/") && options.method === "POST") {
      const phase = path.includes("/post/") ? "post" : "pre";
      const score = phase === "pre" ? 4 : 8;
      return jsonResponse({
        phase,
        score,
        maximum_score: 9,
        question_scores: (phase === "pre" ? [2, 1, 1] : [3, 3, 2]).map(
          (points, index) => ({ question_id: `${phase}-${index + 1}`, points }),
        ),
      });
    }

    if (path.includes("/api/instructional-challenges/") && options.method === "POST") {
      const answers = JSON.parse(options.body).answers;
      const correct = answers.every((answer) => answer.choice_id.endsWith("-correct"));
      return jsonResponse({
        correct,
        components: answers.map((answer) => ({
          dimension: answer.dimension,
          correct: answer.choice_id.endsWith("-correct"),
          feedback: answer.choice_id.endsWith("-correct")
            ? "That part is supported."
            : "Trace this part again.",
        })),
        explanation: correct ? "The complete diagnosis connects behavior to correction." : null,
        category: correct ? "logical" : null,
      });
    }

    return jsonResponse({ detail: "Not found" }, 404);
  });
}

async function answerCurrentQuestion(user, answerKind = "Correct") {
  const choices = screen.getAllByRole("radio", { name: new RegExp(`^${answerKind}`, "i") });
  for (const choice of choices) await user.click(choice);
}

async function completeAssessment(user, phase) {
  for (let question = 1; question <= 3; question += 1) {
    await answerCurrentQuestion(user);
    await user.click(
      screen.getByRole("button", {
        name: question === 3 ? new RegExp(`finish ${phase}-assessment`, "i") : /next question/i,
      }),
    );
    if (question < 3) {
      await screen.findByText(new RegExp(`Question ${question + 1} of 3`, "i"));
    }
  }
}

async function completeInstructionalChallenge(user, id) {
  await screen.findByRole("heading", { name: `Instructional challenge ${id}` });
  await answerCurrentQuestion(user);
  await user.click(screen.getByRole("button", { name: /^check answer$/i }));
  expect(await screen.findByText(/complete diagnosis connects behavior/i)).toBeInTheDocument();
  await user.click(
    screen.getByRole("button", {
      name: id === 4 ? /continue to post-assessment/i : /next challenge/i,
    }),
  );
}

describe("DebugLab milestone 2 learning screens", () => {
  beforeEach(() => {
    installSuccessfulApiMock();
  });

  it("explains the complete experience and opens the pre-assessment", async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByText(/15–20 minutes/i)).toBeInTheDocument();
    expect(screen.getByText(/four guided challenges/i)).toBeInTheDocument();
    expect(screen.getByRole("main", { name: /current learning activity/i })).not.toHaveFocus();

    await user.click(screen.getByRole("button", { name: /begin pre-assessment/i }));

    expect(await screen.findByRole("heading", { name: /pre-assessment/i })).toBeInTheDocument();
    expect(screen.getByText(/Question 1 of 3/i)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /hint/i })).not.toBeInTheDocument();
    expect(screen.getByRole("main", { name: /current learning activity/i })).toHaveFocus();
  });

  it("requires all three assessment dimensions without revealing feedback", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("button", { name: /begin pre-assessment/i }));
    await screen.findByRole("heading", { name: /pre-assessment/i });

    await user.click(screen.getByRole("button", { name: /next question/i }));
    expect(screen.getByRole("alert")).toHaveTextContent("Complete all three parts");
    expect(screen.getAllByRole("radio")[0]).toHaveFocus();
    expect(screen.getAllByRole("radio")[0]).toHaveAttribute("aria-invalid", "true");

    await answerCurrentQuestion(user, "Incorrect");
    await user.click(screen.getByRole("button", { name: /next question/i }));

    expect(await screen.findByText(/Question 2 of 3/i)).toBeInTheDocument();
    expect(screen.queryByText(/correct|incorrect/i, { selector: ".feedback" })).not.toBeInTheDocument();
  });

  it("lets learners review an earlier assessment answer without losing it", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("button", { name: /begin pre-assessment/i }));
    await screen.findByRole("heading", { name: /pre-assessment/i });

    await answerCurrentQuestion(user);
    await user.click(screen.getByRole("button", { name: /next question/i }));
    expect(await screen.findByText(/Question 2 of 3/i)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /previous question/i }));
    expect(await screen.findByText(/Question 1 of 3/i)).toBeInTheDocument();
    expect(screen.getAllByRole("radio", { name: /^Correct/i })).toHaveLength(3);
    expect(screen.getAllByRole("radio", { name: /^Correct/i }).every((radio) => radio.checked)).toBe(true);
  });

  it("uses the brand as a skip link without resetting learner progress", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("button", { name: /begin pre-assessment/i }));
    await screen.findByRole("heading", { name: /pre-assessment/i });

    await user.click(screen.getByRole("link", { name: /skip to the current activity/i }));

    expect(screen.getByRole("heading", { name: /pre-assessment/i })).toBeInTheDocument();
    expect(screen.getByText(/Question 1 of 3/i)).toBeInTheDocument();
  });

  it("provides instructional hints, targeted retry feedback, and correction explanations", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("button", { name: /begin pre-assessment/i }));
    await screen.findByRole("heading", { name: /pre-assessment/i });
    await completeAssessment(user, "pre");
    await screen.findByRole("heading", { name: "Instructional challenge 1" });

    await user.click(screen.getByRole("button", { name: /^check answer$/i }));
    expect(screen.getByRole("alert")).toHaveTextContent("Complete every response");
    expect(screen.getAllByRole("radio")[0]).toHaveFocus();
    expect(screen.getAllByRole("radio")[0]).toHaveAttribute("aria-invalid", "true");

    await user.click(screen.getByRole("button", { name: /reveal hint 1/i }));
    expect(screen.getByText("Challenge 1 hint 1")).toBeInTheDocument();
    expect(screen.getByRole("complementary", { name: /revealed hints/i })).toHaveAttribute(
      "aria-live",
      "polite",
    );

    await answerCurrentQuestion(user, "Incorrect");
    await user.click(screen.getByRole("button", { name: /^check answer$/i }));
    expect(await screen.findAllByText("Trace this part again.")).toHaveLength(3);
    expect(screen.queryByText(/complete diagnosis connects behavior/i)).not.toBeInTheDocument();

    await answerCurrentQuestion(user);
    await user.click(screen.getByRole("button", { name: /^check answer$/i }));
    expect(await screen.findByText(/complete diagnosis connects behavior/i)).toBeInTheDocument();
  });

  it("moves through all four challenges and the novel post-assessment", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("button", { name: /begin pre-assessment/i }));
    await screen.findByRole("heading", { name: /pre-assessment/i });
    await completeAssessment(user, "pre");

    for (let challengeId = 1; challengeId <= 4; challengeId += 1) {
      await completeInstructionalChallenge(user, challengeId);
    }

    expect(await screen.findByRole("heading", { name: /post-assessment/i })).toBeInTheDocument();
    expect(screen.getByText(/Question 1 of 3/i)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /hint/i })).not.toBeInTheDocument();

    await completeAssessment(user, "post");
    expect(await screen.findByRole("heading", { name: /see what changed/i })).toBeInTheDocument();
    expect(screen.getByText("+4")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /continue to reflection/i }));
    expect(screen.getByRole("heading", { name: /reflect on your debugging process/i })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /finish debuglab/i }));
    expect(screen.getByRole("alert")).toHaveTextContent("Write a short reflection");
    expect(screen.getByRole("textbox")).toHaveFocus();
    expect(screen.getByRole("textbox")).toHaveAttribute("aria-invalid", "true");

    await user.type(screen.getByRole("textbox"), "Tracing values one step at a time.");
    await user.click(screen.getByRole("button", { name: /finish debuglab/i }));
    expect(screen.getByRole("heading", { name: /finished the debugging lab/i })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /restart debuglab/i }));
    expect(screen.getByRole("heading", { name: /learn to read/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /begin pre-assessment/i })).toBeInTheDocument();
  });

  it("prevents a duplicate assessment submission", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("button", { name: /begin pre-assessment/i }));
    await screen.findByRole("heading", { name: /pre-assessment/i });

    for (let question = 1; question <= 2; question += 1) {
      await answerCurrentQuestion(user);
      await user.click(screen.getByRole("button", { name: /next question/i }));
      await screen.findByText(new RegExp(`Question ${question + 1} of 3`, "i"));
    }
    await answerCurrentQuestion(user);
    await user.dblClick(screen.getByRole("button", { name: /finish pre-assessment/i }));
    await screen.findByRole("heading", { name: "Instructional challenge 1" });

    const submissions = globalThis.fetch.mock.calls.filter(
      ([url, options]) => url === "/api/assessments/pre/evaluate" && options?.method === "POST",
    );
    expect(submissions).toHaveLength(1);
  });

  it("recovers when the first API request fails and is retried", async () => {
    globalThis.fetch = vi.fn().mockRejectedValue(new TypeError("Failed to fetch"));
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("button", { name: /begin pre-assessment/i }));

    expect(await screen.findByRole("heading", { name: /couldn’t load this step/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /try again/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /back to welcome/i })).toBeInTheDocument();

    installSuccessfulApiMock();
    await user.click(screen.getByRole("button", { name: /try again/i }));
    expect(await screen.findByRole("heading", { name: /pre-assessment/i })).toBeInTheDocument();
  });
});
