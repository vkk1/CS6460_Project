"""Typed API contracts for predetermined DebugLab learning content."""

from enum import StrEnum

from pydantic import BaseModel, ConfigDict, Field


class ErrorCategory(StrEnum):
    """The three debugging categories covered by DebugLab."""

    SYNTAX = "syntax"
    RUNTIME = "runtime"
    LOGICAL = "logical"


class AnswerChoice(BaseModel):
    """A structured learner response option."""

    model_config = ConfigDict(frozen=True)

    id: str = Field(min_length=1)
    label: str = Field(min_length=1)


class ChallengeFeedback(BaseModel):
    """Predetermined feedback for a particular incorrect response."""

    model_config = ConfigDict(frozen=True)

    choice_id: str = Field(min_length=1)
    message: str = Field(min_length=1)


class DebuggingChallenge(BaseModel):
    """A reusable instructional challenge definition."""

    model_config = ConfigDict(frozen=True)

    id: int = Field(gt=0)
    title: str = Field(min_length=1)
    category: ErrorCategory
    code: str = Field(min_length=1)
    prompt: str = Field(min_length=1)
    choices: tuple[AnswerChoice, ...] = Field(min_length=2)
    correct_answer: str = Field(min_length=1, exclude=True)
    incorrect_feedback: tuple[ChallengeFeedback, ...] = ()
    hints: tuple[str, ...] = Field(min_length=1)
    explanation: str = Field(min_length=1)
    scaffold_level: int = Field(ge=1, le=4)


class LearnerChallenge(BaseModel):
    """Challenge fields that are safe to send before a learner submits."""

    model_config = ConfigDict(frozen=True)

    id: int = Field(gt=0)
    title: str = Field(min_length=1)
    code: str = Field(min_length=1)
    prompt: str = Field(min_length=1)
    choices: tuple[AnswerChoice, ...] = Field(min_length=2)
    hints: tuple[str, ...] = Field(min_length=1)
    scaffold_level: int = Field(ge=1, le=4)


class ChallengeSubmission(BaseModel):
    """A structured answer submitted for deterministic evaluation."""

    choice_id: str = Field(min_length=1, max_length=100)


class ChallengeEvaluation(BaseModel):
    """Instructional feedback returned after evaluating an answer."""

    correct: bool
    feedback: str = Field(min_length=1)
    explanation: str | None = None
    category: ErrorCategory | None = None


class HealthResponse(BaseModel):
    """Health response returned by the API."""

    status: str
    service: str
