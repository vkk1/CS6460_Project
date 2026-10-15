# Milestone 1 verification

Verification date: October 15, 2026

## Automated checks

- [x] React production build completes.
- [x] Frontend interaction tests cover welcome, loading, validation, hints,
      incorrect feedback, retry, correct explanation, completion, and API failure.
- [x] FastAPI tests cover health, learner-safe challenge retrieval, correct and
      incorrect evaluation, invalid answers, and missing challenges.
- [x] The Vite development proxy targets FastAPI on port 8001.
- [x] Production dependencies contain no database, authentication, AI, or Python
      execution service.

## Acceptance criteria

- [x] React frontend runs locally.
- [x] FastAPI backend runs locally.
- [x] Frontend and backend communicate through `/api`.
- [x] One complete debugging challenge is implemented.
- [x] Learners can submit an answer.
- [x] Incorrect responses receive targeted instructional feedback.
- [x] Two optional hints are available progressively.
- [x] Learners can retry after an incorrect response.
- [x] The welcome/start and completion experiences work.
- [x] The project models the six stages needed by the final learner flow.
- [x] No database, authentication, AI generation, or arbitrary code execution is present.
- [x] Local setup, testing, and deployment instructions are documented.
- [x] A public Vercel deployment exists at
      `https://cs-6460-project.vercel.app/`.
- [x] The deployed interaction has been completed in a fresh browser session.
- [x] The deployed browser console has been checked for critical errors.

## Verified production checks

- [x] Public frontend returns HTTP 200.
- [x] `/api/health` returns `status: ok`.
- [x] `/api/challenges/1` returns learner-safe content.
- [x] Incorrect evaluation returns targeted feedback without the explanation.
- [x] Correct evaluation returns the runtime category and final explanation.
- [x] A missing challenge returns HTTP 404.

## Production verification still required

After deploying from Vercel, complete this script using the public URL:

1. Load the welcome screen in a private/incognito browser window.
2. Start the challenge.
3. Submit once without selecting an answer.
4. Reveal both hints.
5. Submit an incorrect response and confirm targeted feedback appears.
6. Submit the correct response and confirm the final explanation appears.
7. Finish the prototype and verify the attempts and hints-used totals.
8. Restart the prototype and confirm state resets.
9. Visit `/api/health` on the public origin and confirm a JSON response with
   `status` equal to `ok`.
10. Check the browser console for critical errors and failed network requests.
