# Milestone 2 content and scaffolding blueprint

This document fixes the learning design before the remaining Milestone 2 code
is written. It covers plan steps 2 and 3 only; the actual question records,
routes, and screens will be implemented in later steps.

## Scoring contract

Every pre- and post-assessment problem contains three independently scored,
structured response components:

1. **Identify** the error type or source.
2. **Explain** why the observed behavior occurs.
3. **Correct** the program appropriately.

Each component is worth one point. Each question is worth three points, and
each three-question assessment is worth nine points. All scoring is
deterministic. Assessment responses are submitted together at the end of the
three-question phase so the interface cannot reveal correctness prematurely.

## Ten-item content matrix

| ID | Stage | Category | Program concept | Correct identify/explain/correct path |
|---|---|---|---|---|
| `pre-1` | Pre-assessment | Syntax | A function header is missing its trailing colon. | Identify the function-header syntax error; explain that Python cannot parse the block header; add the colon. |
| `pre-2` | Pre-assessment | Runtime | A program divides a total by a count whose value is zero. | Identify division by zero; explain that division executes with a zero denominator; guard the empty case before dividing. |
| `pre-3` | Pre-assessment | Logical | A loop intended to total four list values stops before the last index. | Identify the incorrect loop bound; explain that the last element is never visited; iterate over the full list or its complete index range. |
| `challenge-1` | Instruction | Runtime | The existing `range(4)` loop indexes a three-item list. | Identify `IndexError`; trace index `3` beyond valid indices `0`–`2`; iterate over the list or use its length. |
| `challenge-2` | Instruction | Syntax | An `if` statement is missing its colon. | Identify the invalid conditional header; explain why execution never begins; add the colon. |
| `challenge-3` | Instruction | Logical | A passing-score check uses `>` when the boundary score should pass. | Identify the boundary-condition error; explain what happens when the score equals the threshold; use `>=`. |
| `challenge-4` | Instruction | Logical | A search function returns `False` inside the loop after inspecting only its first odd value. | Identify the premature return; explain why later values are skipped; move the failure return after the loop. |
| `post-1` | Post-assessment | Syntax | A function body is not indented beneath its header. | Identify the missing indented block; explain Python's block requirement; indent the body. |
| `post-2` | Post-assessment | Runtime | A string is concatenated directly with an integer. | Identify the incompatible operand types; explain that `+` cannot combine those values as written; convert the number or use formatted output. |
| `post-3` | Post-assessment | Logical | A total variable is replaced by each list item instead of accumulating it. | Identify assignment in place of accumulation; explain why only the final item remains; change the update to accumulation. |

The post-assessment uses different failure mechanisms from both the
pre-assessment and instruction. It therefore measures transfer rather than
recognition of a previously shown program.

## Instructional scaffolding sequence

### Challenge 1 — High support

- Composite multiple-choice diagnosis based on the existing working challenge.
- Two progressively revealed attention-directing hints.
- Detailed, choice-specific feedback after an incorrect attempt.
- Retry until correct, followed by a complete explanation.
- Learner-facing support label: **High support**.
- Internal scaffold level: `4`.

### Challenge 2 — Guided

- Separate structured identify, explain, and correct components.
- Two progressively revealed hints.
- Targeted feedback tied to the component and selected misconception.
- Retry until all required components are correct.
- Learner-facing support label: **Guided**.
- Internal scaffold level: `3`.

### Challenge 3 — Reduced support

- Three structured components with shorter prompts and broader distractors.
- One attention-directing hint.
- Concise feedback that identifies evidence to reconsider without naming the
  correction.
- An explanation/evidence selection is required before submission.
- Learner-facing support label: **Reduced support**.
- Internal scaffold level: `2`.

### Challenge 4 — Minimal support

- The learner completes identify, explain, and correct components with minimal
  prompting.
- At most one hint; the initial content design will use one trace-oriented hint.
- Feedback remains educational but is less directive than in earlier items.
- Learner-facing support label: **Minimal support**.
- Internal scaffold level: `1`.

## Content-writing constraints

- Hints direct attention to evidence and never state the final edit.
- Incorrect feedback addresses the selected misconception rather than saying
  only “incorrect.”
- Correct feedback connects program behavior, cause, and correction.
- Assessment screens provide no hints, retry guidance, or answer revelation.
- Instructional attempts and hint usage never change assessment scores.
- All accepted answers remain predetermined; no submitted Python is executed.
