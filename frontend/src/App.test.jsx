import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App.jsx";

const challenge = {
  id: 1,
  title: "Trace the list indices",
  code: "numbers = [1, 2, 3]\n\nfor i in range(4):\n    print(numbers[i])",
  prompt: "What happens when this program runs?",
  choices: [
    { id: "syntax-error", label: "It fails before running because the loop syntax is invalid." },
    { id: "index-error", label: "It prints three values, then tries to access an invalid list index." },
    { id: "prints-all", label: "It prints every number in the list and finishes successfully." },
  ],
  hints: [
    "Write down the values produced by range(4).",
    "Compare those values with the valid indices of a three-item list.",
  ],
  scaffold_level: 4,
};

function jsonResponse(payload, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: vi.fn().mockResolvedValue(payload),
  };
}

function installSuccessfulApiMock() {
  globalThis.fetch = vi.fn(async (url, options = {}) => {
    if (options.method === "POST") {
      const { choice_id: choiceId } = JSON.parse(options.body);
      if (choiceId === "index-error") {
        return jsonResponse({
          correct: true,
          feedback: "Correct. You traced the fourth attempted list access.",
          explanation: "Index 3 is invalid for a three-item list.",
          category: "runtime",
        });
      }

      return jsonResponse({
        correct: false,
        feedback: "The first three iterations work. Check the final index.",
        explanation: null,
        category: null,
      });
    }

    if (String(url).endsWith("/api/challenges/1")) {
      return jsonResponse(challenge);
    }

    return jsonResponse({ detail: "Not found" }, 404);
  });
}

describe("DebugLab milestone flow", () => {
  beforeEach(() => {
    installSuccessfulApiMock();
  });

  it("loads the challenge from the welcome screen", async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByRole("heading", { name: /learn to read/i })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /start debugging/i }));

    expect(await screen.findByRole("heading", { name: challenge.title })).toBeInTheDocument();
    expect(globalThis.fetch).toHaveBeenCalledWith(
      "/api/challenges/1",
      expect.objectContaining({ headers: { Accept: "application/json" } }),
    );
  });

  it("returns to the welcome screen when the DebugLab brand is clicked", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("button", { name: /start debugging/i }));
    expect(await screen.findByRole("heading", { name: challenge.title })).toBeInTheDocument();

    await user.click(screen.getByRole("link", { name: /debuglab home/i }));

    expect(screen.getByRole("heading", { name: /learn to read/i })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: challenge.title })).not.toBeInTheDocument();
  });

  it("supports validation, hints, retry, explanation, and completion", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("button", { name: /start debugging/i }));
    await screen.findByRole("heading", { name: challenge.title });

    await user.click(screen.getByRole("button", { name: /check answer/i }));
    expect(screen.getByRole("alert")).toHaveTextContent("Choose an answer");

    await user.click(screen.getByRole("button", { name: /reveal hint 1/i }));
    await user.click(screen.getByRole("button", { name: /reveal hint 2/i }));
    expect(screen.getByText(challenge.hints[0])).toBeInTheDocument();
    expect(screen.getByText(challenge.hints[1])).toBeInTheDocument();

    await user.click(screen.getByRole("radio", { name: /finishes successfully/i }));
    await user.click(screen.getByRole("button", { name: /^check answer$/i }));
    expect(await screen.findByText(/first three iterations work/i)).toBeInTheDocument();
    expect(screen.queryByText(/index 3 is invalid/i)).not.toBeInTheDocument();

    await user.click(screen.getByRole("radio", { name: /invalid list index/i }));
    await user.click(screen.getByRole("button", { name: /check another answer/i }));
    expect(await screen.findByText(/index 3 is invalid/i)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /finish prototype/i }));
    expect(screen.getByRole("heading", { name: /you debugged it/i })).toBeInTheDocument();
    expect(within(screen.getByText("Attempts").parentElement).getByText("2")).toBeInTheDocument();
    expect(within(screen.getByText("Hints used").parentElement).getByText("2")).toBeInTheDocument();
  });

  it("shows a recoverable error when the API is unavailable", async () => {
    globalThis.fetch = vi.fn().mockRejectedValue(new TypeError("Failed to fetch"));
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("button", { name: /start debugging/i }));

    expect(await screen.findByRole("heading", { name: /couldn’t load/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /try again/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /back to welcome/i })).toBeInTheDocument();
  });
});
