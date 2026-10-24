import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import ResultsScreen, { formatChange } from "./ResultsScreen.jsx";

describe("ResultsScreen", () => {
  it("formats positive, unchanged, and negative score differences", () => {
    expect(formatChange(3)).toBe("+3");
    expect(formatChange(0)).toBe("0");
    expect(formatChange(-2)).toBe("-2");
  });

  it("shows a negative change without hiding either assessment score", () => {
    render(<ResultsScreen preScore={8} postScore={5} onContinue={vi.fn()} />);

    expect(screen.getByText("8")).toBeInTheDocument();
    expect(screen.getByText("5")).toBeInTheDocument();
    expect(screen.getByText("-3")).toBeInTheDocument();
    expect(screen.getByText(/useful evidence/i)).toBeInTheDocument();
  });
});
