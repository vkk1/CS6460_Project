# Milestone 2 completion report

Report date: October 24, 2026

## Outcome

DebugLab is feature complete for Milestone 2. A learner can move through the
orientation, three-question pre-assessment, four instructional challenges,
three-question post-assessment, results, reflection, and completion states.

## Features completed

- Concise orientation with a 15–20 minute estimate.
- Three-question pre-assessment with no hints or premature answer feedback.
- Deterministic identify/explain/correct scoring out of nine points.
- Four instructional challenges covering syntax, runtime, and logical errors.
- Decreasing support levels and hint availability across the practice sequence.
- Targeted feedback, retries, and final explanations during practice.
- Three novel post-assessment questions using the same scoring construct.
- Results showing the pre-score, post-score, and signed change.
- Session-only metacognitive reflection and final completion state.
- Clear stage and item progress with guarded forward navigation.
- Responsive layouts for assessment, challenge, results, and reflection screens.
- Graceful API error handling and retry behavior.

## Main implementation files

- `api/data.py` — ten predetermined debugging problems and feedback.
- `api/models.py` — assessment, scoring, challenge, and learner-safe contracts.
- `api/index.py` — assessment and instructional retrieval/evaluation routes.
- `frontend/src/App.jsx` — complete learner flow and API orchestration.
- `frontend/src/components/AssessmentScreen.jsx` — reusable pre/post UI.
- `frontend/src/components/InstructionalChallengeScreen.jsx` — scaffolded practice UI.
- `frontend/src/components/ResultsScreen.jsx` — score comparison.
- `frontend/src/components/ReflectionScreen.jsx` — reflection and validation.
- `frontend/src/state/sessionReducer.js` — single-session state and guarded stages.
- `frontend/src/styles.css` — responsive learner-facing presentation.
- `tests/` and frontend test files — scoring, contracts, state, and full-flow coverage.

## Verification

- Backend: 27 tests pass.
- Frontend: 17 tests pass.
- Vite production build passes.
- Local frontend and FastAPI integration pass.
- Public Vercel frontend and API return HTTP 200.
- Production serves the same frontend asset hashes as the local build.
- Production assessment scoring returns the expected `9 / 9` result.
- Production instructional evaluation returns the expected final explanation.

Detailed evidence is in `docs/milestone-2-verification.md`.

## Deployment

Production URL: `https://cs-6460-project.vercel.app/`

The repository was already synchronized with its GitHub remote, and the
connected Vercel deployment serves the current Milestone 2 application. A direct
CLI deployment was not used because no Vercel credentials were available in the
execution environment.

## Known limitations

- Browser-control infrastructure was unavailable during the final verification,
  so the documented rendered-browser walkthrough and console inspection remain
  pending.
- Session state intentionally resets on refresh and is not persisted.
- Reflection responses intentionally remain local to the current session.

No known automated-test, build, local API, or production API failures remain.

## Exact Milestone 3 work

1. Complete the documented local and production browser walkthroughs.
2. Inspect the browser console and network panel for runtime failures.
3. Test desktop, tablet, and mobile layouts visually.
4. Perform keyboard-only navigation and basic screen-reader checks.
5. Conduct beta testing with another learner and record usability findings.
6. Refine wording, hints, distractors, and feedback based on that evidence.
7. Fix discovered bugs without expanding the project scope.
8. Remove any remaining dead code and verify dependencies.
9. Re-run all automated, build, local, and production checks.
10. Finalize Milestone 3 documentation and deployment status.
