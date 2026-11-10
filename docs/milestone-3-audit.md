# Milestone 3 audit and learning-alignment review

Audit date: November 10, 2026

## Scope

This document records implementation and verification for all fifteen
items in the Milestone 3 completion plan. Its initial audit covered:

1. establish the Milestone 3 audit record;
2. run and inspect the complete application locally;
3. verify every learner-flow requirement; and
4. audit all ten problems against the learning objective.

It now also records the educational feedback review, scoring verification,
error-handling hardening, accessibility pass, responsive review, heuristic
usability review, cleanup, local regression checks, production deployment,
documentation, and final acceptance review from Steps 5–15.

Milestones 1 and 2 are treated as complete baselines. This audit does not add
new product features or reopen their architecture decisions.

## Baseline

The working tree was clean before this audit. The milestone documents in the
repository are byte-for-byte identical to the copies provided for review.

| Check | Result |
| --- | --- |
| Backend suite | 27 tests passed |
| Frontend suite | 17 tests passed |
| Production frontend build | Passed with Vite 7.3.7 |
| Local frontend | HTTP 200 at `http://127.0.0.1:5173/` |
| Local API through Vite proxy | `GET /api/health` returned HTTP 200 and `status: ok` |
| Pre-assessment retrieval | HTTP 200; 3 learner-safe questions |
| Post-assessment retrieval | HTTP 200; 3 learner-safe questions |
| Perfect pre-assessment submission | HTTP 200; 9 / 9 |
| Perfect post-assessment submission | HTTP 200; 9 / 9 |
| Instructional challenge retrieval | All 4 returned HTTP 200 |
| Incorrect instructional submissions | All returned targeted feedback and no final explanation |
| Correct instructional submissions | All returned the explanation and expected error category |

The live service checks used the same-origin path through Vite, so they also
verified the local frontend-to-FastAPI proxy configuration rather than calling
FastAPI directly.

## Rendered-browser status

The required Windows computer-use helper could not connect to its native pipe.
The required retry, JavaScript-session reset, reinitialization, and final retry
all failed with:

```text
Computer Use native pipe is unavailable: failed to connect native pipe:
The system cannot find the file specified. (os error 2)
```

Consequently, this audit does **not** claim a rendered-browser walkthrough,
visual inspection, keyboard walkthrough, console inspection, or responsive
viewport inspection. Those checks remain open and must be completed when the
browser-control helper is available. The successful frontend interaction tests
and live HTTP checks provide useful coverage but are not represented as a
substitute for that manual evidence.

## Initial issue register

| ID | Priority | Finding | Evidence | Planned disposition |
| --- | --- | --- | --- | --- |
| M3-001 | Critical verification gap | The rendered local walkthrough is blocked by unavailable browser-control infrastructure. | Native-pipe failure after the required recovery sequence. | Repeat the full walkthrough when browser control is available; do not mark Milestone 3 complete before then. |
| M3-002 | Resolved | Successful API responses were parsed but not checked for the shape expected by React. A malformed HTTP 200 response could reach a component and cause an unusable state. | Learner-path retrieval and evaluation responses now pass explicit structural and consistency checks in `frontend/src/services/api.js`. | Resolved with regression tests during Step 7. |
| M3-003 | Resolved by approved substitution | No human beta-test evidence exists because no learners have used the application. | The user explicitly requested a heuristic usability review instead of human testing for Step 10. | Completed the documented Nielsen-style review and implemented its three actionable findings. |
| M3-004 | Resolved | Milestone 1 challenge endpoints, models, client functions, data, schema constants, and tests remained outside the final learner path. | The user confirmed there are no users or external consumers; repository reference searches found no current imports or calls. | Removed during Step 11; the final API exposes only health, assessment, and instructional routes. |

No critical application defect was found by the automated suites, source audit,
or live local API exercise.

## Learner-flow verification

### Orientation

- The welcome screen identifies DebugLab as Python debugging practice.
- It states that the learner should already have introductory Python knowledge.
- It explains the assess-practice-apply sequence.
- It identifies four guided challenges and gives a 15–20 minute estimate.
- The primary action is explicitly labeled `Begin pre-assessment`.

Status: implemented and covered by the frontend interaction suite. Rendered
clarity remains pending visual inspection.

### Pre-assessment

- Exactly three questions are returned.
- Each question contains identify, explain, and correct components.
- The learner payload excludes answer keys and error categories.
- The UI does not provide hint controls or instructional feedback.
- Answers are submitted together only after the third question.
- Deterministic scoring supports 0–9 points and partial credit by dimension.

Status: verified by source review, automated tests, and live local requests.

### Instructional challenges

- Exactly four challenges are available.
- Support levels decrease in order: high, guided, reduced, minimal.
- Scaffold levels decrease in order: 4, 3, 2, 1.
- Hint counts decrease in order: 2, 2, 1, 1.
- Incorrect responses return component-specific feedback without the final
  explanation.
- Correct responses return the final explanation and category.
- The React interaction permits revision and retry before continuing.
- The sequence covers runtime, syntax, and logical errors.

Status: verified by source review, automated tests, and live local requests.

### Post-assessment

- Exactly three questions are returned.
- They use the same identify-explain-correct scoring construct as the
  pre-assessment.
- Their code samples and defects are distinct from the pre-assessment and
  instructional examples.
- The UI contains no hints or instructional answer feedback.
- The maximum score is 9.

Status: verified by source review, automated tests, and live local requests.

### Results and reflection

- Results display the pre-score, post-score, and signed change.
- Automated component tests cover positive, zero, and negative changes.
- Reflection uses a labeled text area, rejects an empty response, states that
  the response is not stored permanently, and leads to a completion screen.
- Restart resets the session to the welcome screen.

Status: verified by source review and frontend interaction tests. Rendered
clarity remains pending visual inspection.

## Learning-objective alignment matrix

The project objective is for learners to identify an error, explain why it
occurs, and propose an appropriate correction. A filled dimension means that
the learner must respond to that dimension in the problem. Challenge 1
intentionally assesses only identification as the most highly scaffolded entry
to practice; its hints and final explanation model the remaining reasoning.

| Problem | Stage | Category | Identify | Explain | Correct | Reasoning required |
| --- | --- | --- | :---: | :---: | :---: | --- |
| Read the function header | Pre | Syntax | ✓ | ✓ | ✓ | Locate the missing colon, connect it to parsing a block header, and repair the header. |
| Calculate an average | Pre | Runtime | ✓ | ✓ | ✓ | Trace the empty list to a zero denominator and guard the division. |
| Total every value | Pre | Logical | ✓ | ✓ | ✓ | Trace the loop indices, notice the omitted item, and choose complete iteration. |
| Trace the list indices | Practice 1 | Runtime | ✓ | — | — | Trace `range(4)` against valid list indices; hints and the final explanation model cause and correction. |
| Repair the conditional header | Practice 2 | Syntax | ✓ | ✓ | ✓ | Locate the incomplete `if` header, explain the parser requirement, and add the colon. |
| Test the boundary value | Practice 3 | Logical | ✓ | ✓ | ✓ | Evaluate the condition at exactly 70 and revise `>` to include the boundary. |
| Find the premature return | Practice 4 | Logical | ✓ | ✓ | ✓ | Trace control flow through the first loop iteration and move the false return until after the loop. |
| Complete the function block | Post | Syntax | ✓ | ✓ | ✓ | Diagnose the missing function-body indentation, explain block structure, and indent the return. |
| Build a score message | Post | Runtime | ✓ | ✓ | ✓ | Trace string construction to the incompatible integer and convert or format the score. |
| Accumulate the prices | Post | Logical | ✓ | ✓ | ✓ | Recognize repeated replacement, explain why the last value remains, and accumulate instead. |

### Coverage conclusions

- All three required error categories are represented in both assessments.
- The instructional sequence represents all three categories and uses two
  distinct logical-error patterns.
- Every assessment question directly measures all three objective dimensions.
- The support reduction is explicit in both the response structure and hint
  availability.
- Pre/post pairs target the same broad category but use genuinely different
  defects:
  - missing header punctuation vs. missing block indentation;
  - division by zero vs. string/integer concatenation;
  - incomplete loop bounds vs. replacement instead of accumulation.
- The problems require tracing syntax, data state, iteration, conditions, or
  control flow rather than recalling category vocabulary alone.

No question needs removal or revision based on this alignment audit. Wording,
distractor, hint, and feedback refinements should be driven by the later
rendered walkthrough and beta-test evidence.

## Steps 5–8 implementation

### Educational feedback review

Every predetermined hint, distractor response, and final explanation was read
in sequence. The review found that:

- feedback identifies a productive next reasoning step instead of merely
  labeling an answer incorrect;
- incorrect feedback does not disclose the accepted correction;
- two-hint challenges progress from locating the relevant line or value to a
  more specific comparison;
- the reduced- and minimal-support challenges retain only one conceptual hint;
- each final explanation names the observed behavior, underlying cause, and
  appropriate correction; and
- all explanations are technically accurate for the displayed Python code.

No content change was justified without rendered-walkthrough or beta-test
evidence. Preserving the current wording avoids turning a preference-only edit
into an unsupported redesign.

### Scoring verification

Automated scoring coverage now exercises every total from 0 through 9 for both
the pre- and post-assessments. Each response verifies that:

- the returned total equals the requested number of correct dimensions;
- the maximum remains 9;
- the three question subtotals add to the total; and
- each dimension continues to contribute exactly one point.

A frontend state test also proves that practice attempts and hint use leave the
pre-score unchanged and that recording the post-score preserves both scores.
The existing interaction test continues to verify duplicate assessment-submit
prevention, while results-component tests cover positive, zero, and negative
score changes.

### Error-handling hardening

The browser API client now validates the complete learner-path contract before
returning a successful payload to React. Validation covers:

- exactly three unique assessment questions with the expected phase and three
  unique identify/explain/correct components;
- assessment totals, maximum score, question subtotals, and score consistency;
- instructional IDs, components, hints, support labels, and matching scaffold
  levels; and
- instructional evaluation dimensions, feedback, correctness consistency,
  final explanations, and error categories.

Malformed HTTP 200 responses now become a recoverable `ApiError` with a clear
message instead of reaching a component in an unsafe shape. HTTP error details
from FastAPI remain intact. Six focused API-client regression tests cover valid
content, malformed content, inconsistent scores/support profiles, incomplete
correct evaluations, and server errors.

### Accessibility improvements and checks

The implementation now:

- moves programmatic focus to the current learning activity after stage and
  item transitions, without stealing focus on the initial welcome screen;
- focuses the first unanswered radio control after an incomplete assessment or
  practice submission;
- marks unanswered choices with `aria-invalid` while the associated error is
  active;
- links assessment and practice forms to their active error messages;
- announces newly revealed hints through a polite live region;
- focuses the reflection text area after empty submission, marks it invalid,
  and retains its help/error description; and
- keeps visible `:focus-visible` styling and reduced-motion support already
  present in the stylesheet.

Automated interaction tests verify the new focus targets, invalid states, live
region, labeled main landmark, and reflection behavior. A static contrast check
of the primary foreground/background pairs produced these ratios:

| Pair | Contrast ratio |
| --- | ---: |
| Primary text / page background | 14.63:1 |
| Muted text / page background | 4.50:1 |
| Accent text / page background | 5.48:1 |
| White text / accent button | 6.08:1 |
| Code text / code background | 14.54:1 |
| Success text / success background | 6.19:1 |
| Guidance text / guidance background | 7.78:1 |
| Error text / page background | 6.39:1 |

These pairs meet the WCAG AA 4.5:1 threshold for normal text. Correctness and
score changes retain explicit text and numeric values, so color is not their
only means of communication.

The rendered keyboard and accessibility-tree walkthrough remains pending. On
November 10, 2026, the computer-use helper again failed its required retry,
session reset, reinitialization, and final retry with the same missing native
pipe error documented above. Automated and source-level checks are recorded as
evidence, not as a replacement for that pending rendered check.

### Verification after Steps 5–8

| Check | Result |
| --- | --- |
| Backend suite | 28 tests passed |
| Frontend suite | 24 tests passed |
| Frontend test files | 4 passed |
| Production frontend build | Passed |

## Steps 9–12 implementation

### Responsive verification

The welcome screen was rendered with Microsoft Edge in headless mode at these
representative viewport sizes:

| Viewport | Result |
| --- | --- |
| Desktop — 1440 × 1000 | Two-column welcome layout, full progress labels, readable text, and complete primary action rendered without clipping. |
| Tablet — 820 × 1100 | Welcome content and learning-path card stacked cleanly; controls and progress remained readable. |
| Mobile — 500 × 900 | Single-column content, number-only progress, full-width primary action, readable copy, and intact learning-path card rendered without horizontal clipping. |

The first render revealed a large outline around the entire application. The
cause was the development Strict Mode effect invoking initial focus management
twice. Focus tracking now compares an explicit stage/item signature, so the
main activity receives focus only after a real learner-view transition. Repeat
desktop and mobile captures confirmed that the initial outline was gone.

The remaining learning screens share the same responsive primitives:

- challenge and reflection grids collapse to one column at 840 pixels;
- sticky code panels become normal-flow panels at that breakpoint;
- assessment choice grids collapse from three columns to one at 620 pixels;
- action rows stack, score cards become one column, and progress labels reduce
  to numbered indicators at the mobile breakpoint; and
- code blocks retain horizontal overflow scrolling.

The frontend interaction suite exercises the assessment, challenge, results,
reflection, and completion DOM at the component level. The computer-use native
pipe remained unavailable, so a rendered interaction walkthrough beyond the
captured welcome layouts remains pending and is not represented as complete.

### Heuristic usability review

Because no learners have used the application, the requested Step 10 review
used Nielsen-style usability heuristics instead of claiming human beta-test
evidence.

| Heuristic | Finding | Action |
| --- | --- | --- |
| Visibility of system status | Stage progress, question/challenge counts, loading states, and submission labels make system state visible. | Retained. |
| Match with learner expectations | Prompts use introductory Python language and ask learners to trace concrete behavior. | Retained. |
| User control and freedom | Learners could advance through assessments but could not review an earlier answer. | Added `Previous question`; saved answers remain selected and editable. |
| Consistency and standards | Forms consistently use fieldsets, radio choices, primary actions, and the same identify/explain/correct vocabulary. | Retained. |
| Error prevention | Required components are checked before navigation, submissions are disabled while pending, and duplicate assessment submission is tested. | Retained. |
| Recognition rather than recall | Code, response choices, hints, feedback, and progress remain visible in context. | Retained. |
| Flexibility and efficiency | The short linear learning design intentionally avoids skipping required instruction; backward assessment review now supports correction without opening arbitrary navigation. | Improved without weakening sequencing. |
| Minimalist design | Each screen contains only the current code, response task, and relevant guidance. | Retained. |
| Error recognition and recovery | The error screen previously labeled every failure a connection problem, including malformed data. | Replaced with the accurate `Something went wrong` label while preserving retry and return-to-welcome actions. |
| Help and guidance | Orientation explains the experience; practice hints and final explanations provide contextual help. | Retained. |

No broad redesign was warranted. The three implemented findings were backward
assessment review, accurate generic error wording, and the initial-focus fix
found during rendered responsive inspection.

### Code and dependency cleanup

The user confirmed that there are no users or compatibility consumers. The
following final-path dead code was therefore removed:

- the duplicate Milestone 1 `CHALLENGES` data record;
- `/api/challenges/{id}` retrieval and evaluation routes;
- legacy challenge request, response, learner, and feedback models;
- unused `fetchChallenge` and `evaluateChallenge` client functions;
- the unused `frontend/src/data/challengeSchema.js` constants; and
- five tests that exercised only the deleted compatibility endpoints.

The health test remains, and the final assessment/instructional contracts keep
their comprehensive coverage. `pip check` reported no broken Python
requirements, and `npm ls --depth=0` reported the expected React, Vite, and
testing packages without an extraneous-package warning.

### Verification after Steps 9–12

| Check | Result |
| --- | --- |
| Backend suite | 23 current-path tests passed |
| Frontend suite | 25 tests passed across 4 files |
| Production frontend build | Passed |
| Python dependency check | No broken requirements |
| Frontend dependency tree | Expected direct dependencies present |
| Fresh local frontend and proxied health endpoint | HTTP 200 |
| Fresh local pre/post perfect submissions | Both returned 9 / 9 |
| Fresh local instructional incorrect/correct paths | All 4 withheld/released explanations correctly |
| Removed Milestone 1 route | Confirmed HTTP 404 |
| Desktop/tablet/mobile welcome rendering | Passed at 1440, 820, and 500 pixel widths |
| Full rendered interaction walkthrough | Still pending because the computer-use native pipe is unavailable |

## Steps 13–15 finalization

### Production deployment verification

The final application revision and documentation were pushed to the remote
`main` branch, and local `main` was confirmed synchronized with it. The
connected Vercel project automatically redeployed the final branch; production
HTML references the final local-build asset `index-BWIb45fA.js`.

Production URL: `https://cs-6460-project.vercel.app/`

| Production check | Result |
| --- | --- |
| Public home page | HTTP 200 |
| Final JavaScript asset | Present in production HTML |
| `/api/health` | HTTP 200; `status: ok` |
| Pre-assessment retrieval and perfect scoring | 3 questions; 9 / 9 |
| Post-assessment retrieval and perfect scoring | 3 questions; 9 / 9 |
| Four instructional retrieval paths | All HTTP 200 |
| Four incorrect instructional paths | All withheld the final explanation |
| Four corrected instructional paths | All returned the expected category and explanation |
| Removed `/api/challenges/1` path | HTTP 404 |
| Desktop production render | Passed at 1440 × 1000 |
| Mobile production render | Passed at 500 × 900 |

No localhost URL, CORS error, missing environment variable, missing asset, or
backend fallback was found in the production path. FastAPI remains part of the
working final architecture.

The computer-use helper again failed its required retry/reset sequence with the
missing native-pipe error. Therefore, the production checks above consist of
live HTTP/API exercises and headless Edge rendering. They do not claim a manual
incognito click-through or browser-console inspection.

### Final documentation

`README.md` now describes the actual final architecture, complete learner flow,
technology, deliberate project scope, exact local setup and test commands,
Vercel routing and deployment behavior, current production URL, Milestone 3
status, verification evidence, and the remaining browser-control limitation.
This audit preserves the detailed issue register, content matrix, heuristic
review, responsive results, cleanup record, and local/production evidence.

### Final acceptance review

| Area | Acceptance result |
| --- | --- |
| Orientation, 3-question pre-assessment, 4 challenges, 3-question post-assessment, results, reflection, completion | Pass — complete flow covered by frontend interaction tests and live content/evaluation paths |
| Syntax, runtime, and logical coverage | Pass |
| Learning-objective alignment | Pass — documented ten-problem matrix |
| Useful feedback and non-revealing hints | Pass — content audit and API leakage tests |
| Decreasing scaffolding | Pass — levels 4, 3, 2, 1 and hints 2, 2, 1, 1 |
| Novel post-assessment problems | Pass |
| Pre-score, post-score, partial credit, and signed change | Pass — every score 0–9 plus positive/zero/negative change tests |
| Practice retries/hints isolated from assessment scores | Pass |
| Navigation, validation, retry, and backward assessment review | Pass |
| Desktop, tablet, and mobile responsiveness | Pass for rendered welcome layouts and shared responsive rules; full rendered click-through remains pending |
| Semantic labels, focus handling, visible control focus, text alternatives to color, and contrast | Pass through source and automated interaction checks |
| Keyboard-only rendered walkthrough | Pending external browser-control availability |
| Local frontend, FastAPI, proxy, tests, and build | Pass |
| Public Vercel frontend, assets, FastAPI, scoring, and instructional evaluation | Pass |
| Critical production console errors | No HTTP/API failure found; manual console inspection remains pending |
| Accounts, database, AI generation, and arbitrary execution absent | Pass |
| README and final architecture documentation | Pass |

No critical application, scoring, content, build, dependency, or production API
defect is known. The two remaining items are verification limitations—the
keyboard-only rendered walkthrough and manual console inspection—not known
learner-facing defects.

Known intentional limitations:

- refreshing resets the in-memory learning session;
- reflection text is not persisted; and
- the project has no accounts, database, analytics, AI grading, or Python code
  execution by design.

## Current milestone conclusion

The repository begins Milestone 3 from a passing, feature-complete Milestone 2
baseline. The live local services and API-mediated learning sequence work, the
learner-flow requirements are implemented, and the ten problems align with the
learning objective. Scoring, response validation, focus behavior, form error
semantics, responsive behavior, backward assessment review, cleanup,
documentation, and production deployment are complete. The keyboard-only
rendered walkthrough and manual console inspection remain explicitly limited by
external browser-control infrastructure; they are not silently treated as
complete.
