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

The current automated suites cover assessment scoring, learner-safe API
payloads, error-category coverage, decreasing scaffolding, hints, targeted
feedback, retries, full-flow navigation, score comparison, reflection,
duplicate-submit prevention, API recovery, and session restart.

## API

The main Milestone 2 endpoints are:

    GET  /api/health
    GET  /api/assessments/{phase}
    POST /api/assessments/{phase}/evaluate
    GET  /api/instructional-challenges/{challenge_id}
    POST /api/instructional-challenges/{challenge_id}/evaluate

The original Milestone 1 challenge endpoints remain available for backward
compatibility.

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

The Milestone 2 frontend asset, health endpoint, assessment retrieval and
scoring, and instructional evaluation endpoints were verified at this URL on
October 24, 2026.

If the GitHub repository is connected to Vercel, pushing the configured
production branch triggers deployment. A manual CLI deployment can instead be
run from the repository root with an authenticated Vercel CLI:

    vercel --prod

## Milestone 2 status

Milestone 2 is feature complete in the repository:

- three-question pre-assessment and deterministic scoring;
- four instructional challenges with decreasing scaffolding;
- syntax, runtime, and logical error coverage;
- predetermined hints, targeted feedback, and retry behavior;
- three novel post-assessment questions;
- pre-score, post-score, and score-change results;
- reflection and completion screens;
- clear progress and guarded navigation; and
- responsive presentation for desktop and mobile widths.

Automated tests, the production build, and local frontend/API integration pass.
The detailed evidence and pending rendered-browser checklist are recorded in
[the Milestone 2 verification report](docs/milestone-2-verification.md).

## Remaining Milestone 3 work

Milestone 3 should focus on:

- completing the rendered local and deployed browser walkthroughs;
- beta testing with another learner;
- fixing issues found during usability testing;
- accessibility and keyboard review;
- wording and content refinement;
- responsive and visual polish;
- deployment and console verification; and
- final documentation cleanup.

No major learner-facing feature should need to be added in Milestone 3.
