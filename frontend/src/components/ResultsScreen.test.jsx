import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import ResultsScreen, { formatChange } from "./ResultsScreen.jsx";

describe("ResultsScreen", () => {
  it("formats positive, unchanged, and negative score differences", () => {
    expect(formatChange(3)).toBe("+3");
    expect(formatChange(0)).toBe("0");
    expect(formatChange(-2)).toBe("-2");
  });

  it.each([
    [5, 8, "+3"],
    [6, 6, "0"],
    [8, 5, "-3"],
  ])("shows the correct change for scores %i and %i", (preScore, postScore, change) => {
    render(<ResultsScreen preScore={preScore} postScore={postScore} onContinue={vi.fn()} />);

    expect(screen.getByText(change)).toBeInTheDocument();
  });
});
