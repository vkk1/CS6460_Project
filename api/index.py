"""FastAPI entry point for DebugLab."""

import os

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from .data import CHALLENGES
from .models import (
    ChallengeEvaluation,
    ChallengeSubmission,
    HealthResponse,
    LearnerChallenge,
)


def _allowed_origins() -> list[str]:
    configured = os.getenv("DEBUGLAB_ALLOWED_ORIGINS", "")
    origins = [origin.strip() for origin in configured.split(",") if origin.strip()]
    return origins or ["http://localhost:5173", "http://127.0.0.1:5173"]


app = FastAPI(
    title="DebugLab API",
    description="Predetermined Python debugging challenges for the DebugLab learner experience.",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=_allowed_origins(),
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)


@app.get("/api/health", response_model=HealthResponse, tags=["system"])
def health() -> HealthResponse:
    """Report whether the API is available."""

    return HealthResponse(status="ok", service="debuglab-api")


@app.get(
    "/api/challenges/{challenge_id}",
    response_model=LearnerChallenge,
    tags=["challenges"],
)
def get_challenge(challenge_id: int) -> LearnerChallenge:
    """Return learner-safe challenge content without answer keys."""

    challenge = CHALLENGES.get(challenge_id)
    if challenge is None:
        raise HTTPException(status_code=404, detail="Challenge not found")
    return LearnerChallenge.model_validate(challenge, from_attributes=True)


@app.post(
    "/api/challenges/{challenge_id}/evaluate",
    response_model=ChallengeEvaluation,
    tags=["challenges"],
)
def evaluate_challenge(
    challenge_id: int,
    submission: ChallengeSubmission,
) -> ChallengeEvaluation:
    """Evaluate a fixed response without executing learner-submitted code."""

    challenge = CHALLENGES.get(challenge_id)
    if challenge is None:
        raise HTTPException(status_code=404, detail="Challenge not found")

    valid_choice_ids = {choice.id for choice in challenge.choices}
    if submission.choice_id not in valid_choice_ids:
        raise HTTPException(status_code=400, detail="Choice is not valid for this challenge")

    if submission.choice_id == challenge.correct_answer:
        return ChallengeEvaluation(
            correct=True,
            feedback=(
                "Correct. You traced the loop far enough to notice the fourth "
                "attempted list access."
            ),
            explanation=challenge.explanation,
            category=challenge.category,
        )

    feedback_by_choice = {
        item.choice_id: item.message for item in challenge.incorrect_feedback
    }
    return ChallengeEvaluation(
        correct=False,
        feedback=feedback_by_choice.get(
            submission.choice_id,
            "Trace the program one line at a time and compare the result with your answer.",
        ),
    )
