# DebugLab

DebugLab is a small interactive learning application for undergraduate students
who know introductory Python and want to improve their debugging skills. The
Milestone 1 prototype asks the learner to trace one short program, diagnose its
runtime error, use optional hints, revise an incorrect answer, and review an
explanation of the correction.

## Learning objective

Given a short Python program containing a syntax, runtime, or logical error,
learners should be able to identify the source or type of the error, explain why
it occurs, and propose an appropriate correction.

## Milestone 1 learner flow

1. Read the welcome and orientation screen.
2. Start the guided debugging challenge.
3. Trace the displayed Python program.
4. Optionally reveal up to two predetermined hints.
5. Submit a structured diagnosis.
6. Use targeted feedback to retry an incorrect response.
7. Review the final explanation after answering correctly.
8. Reach the completion screen and review attempts and hint usage.

The architecture also defines the eventual Welcome, Pre-Assessment,
Instruction, Post-Assessment, Results, and Reflection stages needed in later
milestones.

## Technology

- React 19 and Vite 7
- CSS
- Python 3.14
- FastAPI
- Vercel

The project intentionally has no accounts, authentication, database, AI-generated
content, third-party APIs, or arbitrary Python execution. All learning content,
hints, accepted answers, and feedback are predetermined.

## Repository layout

```text
api/                    FastAPI application, models, and fixed challenge data
frontend/               React application and browser tests
tests/                  FastAPI contract tests
requirements.txt        Production Python dependencies
requirements-dev.txt    Local testing dependencies
vercel.json             Production build, routing, and function configuration
```

## Local setup

### Backend

From the repository root in PowerShell:

```powershell
py -m venv .venv
& '.\.venv\Scripts\python.exe' -m pip install -r requirements-dev.txt
```

Start FastAPI on the port expected by the Vite proxy:

```powershell
& '.\.venv\Scripts\python.exe' -m uvicorn api.index:app --host 127.0.0.1 --port 8001
```

Add `--reload` during development if Windows allows the reload process to bind
successfully. The API documentation is available at
`http://127.0.0.1:8001/docs`.

### Frontend

In a second PowerShell terminal:

```powershell
cd frontend
npm ci
npm run dev
```

Open `http://127.0.0.1:5173`. The Vite development server proxies `/api`
requests to `http://127.0.0.1:8001`.

On the original development machine, a user-level PowerShell wrapper shadows
the system Node installation. If `node --version` reports an obsolete version,
run npm explicitly with:

```powershell
& 'C:\Program Files\nodejs\npm.cmd' run dev
```

## Tests

Run backend tests from the repository root:

```powershell
& '.\.venv\Scripts\python.exe' -m pytest
```

Run frontend interaction tests:

```powershell
cd frontend
npm test
```

Create the production frontend build:

```powershell
npm run build
```

## Vercel deployment

The Vercel project must use the repository root, not `frontend/`, because the
FastAPI function and `requirements.txt` live at the root. `vercel.json` supplies
the remaining settings:

- Build command: `cd frontend && npm ci && npm run build`
- Output directory: `frontend/dist`
- Framework: Vite
- Python entry point: `api/index.py`
- Python version: 3.14 from `.python-version`

No environment variables are required for the normal deployment. The React app
uses relative `/api` URLs, so the frontend and FastAPI function share the same
Vercel origin.

`DEBUGLAB_ALLOWED_ORIGINS` is optional. Set it only if a frontend hosted on a
different domain must call this API directly. Its value would be a comma-separated
list of complete origins, for example:

```text
https://example.edu,https://preview.example.edu
```

After connecting the Git repository, deploy the current `main` branch from the
Vercel dashboard. Each later push to the configured production branch will
trigger another deployment.

Public Milestone 1 deployment:

```text
https://cs-6460-project.vercel.app/
```

## Current status

Milestone 1 implements one complete debugging interaction and the React/FastAPI
connection. The local application and public Vercel frontend/API have been
verified. A final manual browser walkthrough and console check remain before the
milestone can be marked fully complete.

Milestone 2 will add the three-question pre-assessment, four instructional
challenges with decreasing scaffolding, three-question post-assessment, scoring,
results, and reflection. Milestone 3 will focus on beta testing, accessibility,
responsive behavior, wording, final polish, and deployment verification.
