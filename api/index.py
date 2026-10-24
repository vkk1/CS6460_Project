"""FastAPI entry point for DebugLab."""

import os

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from .data import ASSESSMENTS, CHALLENGES, INSTRUCTIONAL_CHALLENGES
from .models import (
    AssessmentPhase,
    AssessmentResult,
    AssessmentSubmission,
    ChallengeEvaluation,
    ChallengeSubmission,
    ComponentEvaluation,
    HealthResponse,
    InstructionalEvaluation,
    InstructionalSubmission,
    LearnerAssessmentQuestion,
    LearnerChallenge,
    LearnerInstructionalChallenge,
    QuestionScore,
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
    "/api/assessments/{phase}",
    response_model=list[LearnerAssessmentQuestion],
    tags=["assessments"],
)
def get_assessment(phase: AssessmentPhase) -> list[LearnerAssessmentQuestion]:
    """Return the three learner-safe questions for an assessment phase."""

    return [
        LearnerAssessmentQuestion.model_validate(question, from_attributes=True)
        for question in ASSESSMENTS[phase]
    ]


@app.post(
    "/api/assessments/{phase}/evaluate",
    response_model=AssessmentResult,
    tags=["assessments"],
)
def evaluate_assessment(
    phase: AssessmentPhase,
    submission: AssessmentSubmission,
) -> AssessmentResult:
    """Score all three questions together without executing learner code."""

    if submission.phase is not phase:
        raise HTTPException(status_code=400, detail="Assessment phase does not match request")

    questions = {question.id: question for question in ASSESSMENTS[phase]}
    submitted_ids = {response.question_id for response in submission.responses}
    if submitted_ids != set(questions):
        raise HTTPException(
            status_code=400,
            detail="Submission must answer every question in this assessment",
        )

    question_scores: list[QuestionScore] = []
    for response in submission.responses:
        question = questions[response.question_id]
        components = {component.dimension: component for component in question.components}
        points = 0

        for answer in response.answers:
            component = components[answer.dimension]
            valid_choice_ids = {choice.id for choice in component.choices}
            if answer.choice_id not in valid_choice_ids:
                raise HTTPException(
                    status_code=400,
                    detail=f"Choice is not valid for {response.question_id}",
                )
            points += int(answer.choice_id == component.correct_answer)

        question_scores.append(
            QuestionScore(question_id=response.question_id, points=points)
        )

    return AssessmentResult(
        phase=phase,
        score=sum(item.points for item in question_scores),
        question_scores=tuple(question_scores),
    )


@app.get(
    "/api/instructional-challenges/{challenge_id}",
    response_model=LearnerInstructionalChallenge,
    tags=["instruction"],
)
def get_instructional_challenge(challenge_id: int) -> LearnerInstructionalChallenge:
    """Return one Milestone 2 instructional challenge without its answer key."""

    challenge = INSTRUCTIONAL_CHALLENGES.get(challenge_id)
    if challenge is None:
        raise HTTPException(status_code=404, detail="Instructional challenge not found")
    return LearnerInstructionalChallenge.model_validate(challenge, from_attributes=True)


@app.post(
    "/api/instructional-challenges/{challenge_id}/evaluate",
    response_model=InstructionalEvaluation,
    tags=["instruction"],
)
def evaluate_instructional_challenge(
    challenge_id: int,
    submission: InstructionalSubmission,
) -> InstructionalEvaluation:
    """Evaluate structured components and return targeted retry guidance."""

    challenge = INSTRUCTIONAL_CHALLENGES.get(challenge_id)
    if challenge is None:
        raise HTTPException(status_code=404, detail="Instructional challenge not found")

    components = {component.dimension: component for component in challenge.components}
    answers = {answer.dimension: answer for answer in submission.answers}
    if set(answers) != set(components):
        raise HTTPException(
            status_code=400,
            detail="Submission must answer every component in this challenge",
        )

    feedback_lookup = {
        (item.dimension, item.choice_id): item.message for item in challenge.feedback
    }
    evaluations: list[ComponentEvaluation] = []
    for dimension, component in components.items():
        answer = answers[dimension]
        valid_choice_ids = {choice.id for choice in component.choices}
        if answer.choice_id not in valid_choice_ids:
            raise HTTPException(
                status_code=400,
                detail="Choice is not valid for this instructional challenge",
            )

        is_correct = answer.choice_id == component.correct_answer
        feedback = (
            "This part of your diagnosis is supported by the program."
            if is_correct
            else feedback_lookup.get(
                (dimension, answer.choice_id),
                "Trace the relevant line again and compare it with your selection.",
            )
        )
        evaluations.append(
            ComponentEvaluation(
                dimension=dimension,
                correct=is_correct,
                feedback=feedback,
            )
        )

    all_correct = all(item.correct for item in evaluations)
    return InstructionalEvaluation(
        correct=all_correct,
        components=tuple(evaluations),
        explanation=challenge.explanation if all_correct else None,
        category=challenge.category if all_correct else None,
    )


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
