# Milestone 2 verification

Verification date: October 24, 2026

## Automated checks

- [x] Backend test suite passes.
- [x] Frontend interaction and state test suites pass.
- [x] Production frontend build completes.
- [x] Assessment retrieval excludes categories and answer keys.
- [x] Pre- and post-assessments each contain three questions and cover syntax,
      runtime, and logical errors.
- [x] Assessment scoring covers zero, partial, and maximum scores.
- [x] Invalid choices, mismatched phases, duplicate questions, and incomplete
      assessment submissions are rejected.
- [x] Four instructional challenges use scaffold levels `4, 3, 2, 1` and hint
      counts `2, 2, 1, 1`.
- [x] Every instructional distractor has predetermined targeted feedback.
- [x] Incorrect instructional responses do not reveal the final explanation.
- [x] Correct instructional responses return the explanation and category.
- [x] Frontend tests cover the complete Welcome-to-Completion flow.
- [x] Frontend tests cover incomplete answers, assessment restrictions, hints,
      targeted retry feedback, duplicate-submit prevention, API recovery,
      score-change variants, reflection validation, and session restart.

## Live local-service checks

- [x] FastAPI starts on `http://127.0.0.1:8001`.
- [x] Vite starts on `http://127.0.0.1:5173`.
- [x] The frontend returns HTTP 200 and contains the React root element.
- [x] The Vite `/api` proxy reaches FastAPI successfully.
- [x] `/api/health` returns `status: ok`.
- [x] `/api/assessments/pre` returns three questions.
- [x] `/api/instructional-challenges/1` returns the first challenge and two hints.

## Rendered-browser walkthrough status

The Windows browser-control helper was unavailable during this verification.
It failed after the required retry and reset sequence with:

```text
Computer Use native pipe is unavailable: failed to connect native pipe:
The system cannot find the file specified. (os error 2)
```

The browser-only checks below must therefore remain pending. Automated tests
exercise these flows, but they are not a substitute for visually inspecting the
rendered application.

## Production deployment checks

- [x] Public frontend returns HTTP 200.
- [x] Public HTML loads the same JavaScript and CSS asset hashes produced by the
      local production build.
- [x] Public `/api/health` returns `status: ok`.
- [x] Public pre- and post-assessment endpoints each return three questions.
- [x] Public Challenge 4 reports minimal support and one hint.
- [x] A predetermined perfect pre-assessment submission returns `9 / 9`.
- [x] A correct Challenge 4 submission returns the logical-error category and
      final explanation.

Production URL: `https://cs-6460-project.vercel.app/`

## Manual browser script

Run this script at `http://127.0.0.1:5173` when browser control is available:

1. Open the app in a fresh browser session.
2. Confirm the orientation explains the pre-check, four guided challenges,
   post-check, and 15–20 minute duration.
3. Start the pre-assessment and confirm it contains exactly three questions.
4. Try to continue with an incomplete answer and confirm validation appears.
5. Confirm no hints, correctness feedback, or explanations appear during the
   pre-assessment.
6. Complete the pre-assessment with a mixture of correct and incorrect choices.
7. On Challenge 1, reveal both hints in order.
8. Submit an incorrect Challenge 1 response and confirm targeted feedback appears
   without the final explanation.
9. Correct the response and confirm the final explanation appears.
10. Complete Challenges 2–4 and confirm the support labels and available hints
    decrease across the sequence.
11. Confirm the post-assessment contains three new questions and no hints.
12. Complete the post-assessment and verify the results screen shows both scores
    out of 9 and the correct signed change.
13. Continue without entering a reflection and confirm validation appears.
14. Enter a reflection, finish, and confirm the completion screen appears.
15. Restart and confirm all session state returns to the welcome screen.
16. Repeat at desktop, tablet, and mobile widths.
17. Use keyboard-only navigation for the primary controls and confirm focus is
    always visible.
18. Check the browser console and network panel for critical errors or failed
    requests.

## Current conclusion

The automated suites, production build, local HTTP/API integration, and public
Vercel frontend/API checks pass.
Milestone 2 should not be described as manually browser-verified until the
pending rendered-browser script above is completed.
