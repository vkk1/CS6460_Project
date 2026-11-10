# DebugLab

DebugLab is an interactive learning application that helps undergraduate
students practice debugging short Python programs. It is designed for learners
who already understand introductory concepts such as variables, conditionals,
loops, lists, and functions.

## Learning objective

Given a short Python program containing a syntax, runtime, or logical error,
learners should be able to:

1. identify the source or type of the error;
2. explain why the error occurs; and
3. propose an appropriate correction.

## Learner experience

The complete activity takes approximately 15–20 minutes:

1. **Orientation** explains the activity and learning objective.
2. **Pre-assessment** presents three debugging problems without hints or
   correctness feedback.
3. **Guided practice** presents four instructional challenges with decreasing
   support, predetermined hints, targeted feedback, and retries.
4. **Post-assessment** presents three new debugging problems without hints or
   instructional feedback.
5. **Results** compares the pre- and post-assessment scores.
6. **Reflection** asks the learner to identify a useful debugging strategy.

Each assessment problem awards one point for identification, one for
explanation, and one for correction. The pre- and post-assessments are each
scored out of nine points.

The four practice challenges cover syntax, runtime, and logical errors. Their
scaffolding decreases from high support to minimal support, with hint counts of
2, 2, 1, and 1.

## Technology

- React 19 and Vite 7
- CSS
- Python 3.14
- FastAPI
- Vercel

All questions, accepted responses, hints, and feedback are predetermined.
FastAPI evaluates structured choices but never executes learner-submitted
Python.

## Project scope

DebugLab intentionally does not include:

- accounts or authentication;
- a database or persistent learner profiles;
- AI-generated content or AI grading;
- arbitrary Python execution;
- instructor dashboards or analytics; or
- third-party application APIs.

Session progress remains in React state and resets when the page is refreshed or
the learner restarts the activity.

## Repository layout

    api/                    FastAPI routes, models, and fixed learning content
    frontend/src/components Reusable assessment, challenge, results, and reflection UI
    frontend/src/state/     Single-session reducer and tests
    frontend/src/services/  Browser API client
    tests/                  FastAPI, scoring, content, and contract tests
    docs/                   Milestone plans and verification records
    requirements.txt        Production Python dependencies
    requirements-dev.txt    Local Python test dependencies
    vercel.json             Production build, routing, and function configuration

## Local setup

### Backend

From the repository root in PowerShell:

    py -m venv .venv
    & '.\.venv\Scripts\python.exe' -m pip install -r requirements-dev.txt
    & '.\.venv\Scripts\python.exe' -m uvicorn api.index:app --host 127.0.0.1 --port 8001

Add --reload during development if desired. FastAPI documentation is available
at http://127.0.0.1:8001/docs.

### Frontend

In a second PowerShell terminal:

    cd frontend
    npm ci
    npm run dev

Open http://127.0.0.1:5173. Vite proxies relative /api requests to FastAPI on
port 8001.

The frontend requires Node.js 20.19 or newer. If a user-level PowerShell wrapper
shadows the system Node installation, invoke npm explicitly:

    & 'C:\Program Files\nodejs\npm.cmd' run dev

## Tests

Run backend tests from the repository root:

    & '.\.venv\Scripts\python.exe' -m pytest

Run frontend interaction and state tests:

    cd frontend
    npm test

Create the production frontend build:

    cd frontend
    npm run build

The current automated suites cover every assessment score from 0 through 9,
learner-safe and structurally validated API payloads, error-category coverage,
decreasing scaffolding, hints, targeted feedback, retries, backward assessment
review, full-flow navigation, score comparison, reflection, accessibility focus
and error states, duplicate-submit prevention, API recovery, and session
restart.

## API

The production API endpoints are:

    GET  /api/health
    GET  /api/assessments/{phase}
    POST /api/assessments/{phase}/evaluate
    GET  /api/instructional-challenges/{challenge_id}
    POST /api/instructional-challenges/{challenge_id}/evaluate

## Vercel deployment

The Vercel project must use the repository root because the FastAPI function and
Python dependencies live outside frontend/. The committed vercel.json
configures:

- build command: cd frontend && npm ci && npm run build;
- output directory: frontend/dist;
- Vite frontend routing;
- the api/index.py Python function; and
- /api/* rewrites to FastAPI.

No environment variables are required for the same-origin production
deployment. DEBUGLAB_ALLOWED_ORIGINS is optional and is needed only if a
frontend on another origin calls the API directly.

Public project URL:

    https://cs-6460-project.vercel.app/

The final frontend asset, health endpoint, assessment retrieval and scoring,
instructional retrieval and evaluation, and removal of the obsolete Milestone
1 route were verified at this URL on November 10, 2026.

If the GitHub repository is connected to Vercel, pushing the configured
production branch triggers deployment. A manual CLI deployment can instead be
run from the repository root with an authenticated Vercel CLI:

    vercel --prod

## Final architecture

The React single-page application owns the current learner session, navigation,
answers, hint use, attempts, scores, and reflection. It requests predetermined
learner-safe content from FastAPI and submits structured choices for
deterministic evaluation. FastAPI keeps answer keys and targeted feedback out of
retrieval responses and never executes learner-submitted Python. Vercel serves
the Vite build and routes same-origin `/api/*` requests to the Python function.

## Milestone 3 status

The Milestone 3 implementation is feature complete:

- the complete orientation-to-reflection learner flow is implemented;
- all questions align with identify, explain, and correct debugging skills;
- support decreases across the four instructional challenges;
- assessment scoring, partial credit, and score changes are verified;
- malformed API responses fail safely instead of reaching React components;
- assessment answers can be reviewed without losing progress;
- keyboard focus, form errors, hints, and reflection have explicit accessibility
  behavior;
- desktop, tablet, and mobile layouts were rendered and reviewed;
- a structured heuristic usability review replaced human beta testing because
  no learners were available; and
- obsolete Milestone 1 compatibility code was removed.

Final verification on November 10, 2026:

- 23 current-path backend tests passed;
- 25 frontend tests across four files passed;
- the Vite production build passed;
- local frontend/API integration and all live scoring paths passed;
- the current production asset and all public API paths passed; and
- public desktop and mobile welcome layouts rendered correctly.

The Windows browser-control helper was unavailable throughout final testing, so
a fresh interactive keyboard-only production walkthrough and browser-console
inspection could not be recorded. Automated full-flow interaction tests, live
production endpoint exercises, and headless Edge rendering all pass, but they
are documented as complementary evidence rather than a claim that the missing
manual check occurred. Detailed evidence and the acceptance review are in the
[Milestone 3 audit](docs/milestone-3-audit.md).
