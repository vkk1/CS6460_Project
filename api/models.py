"""Typed contracts for predetermined DebugLab learning content.

The Milestone 1 contracts remain available while Milestone 2 is built.  The
assessment and instructional-sequence models below define the complete shape
needed by the next implementation steps without changing the working prototype
routes yet.
"""

from enum import StrEnum

from pydantic import BaseModel, ConfigDict, Field, model_validator


class ErrorCategory(StrEnum):
    """The three debugging categories covered by DebugLab."""

    SYNTAX = "syntax"
    RUNTIME = "runtime"
    LOGICAL = "logical"


class AssessmentPhase(StrEnum):
    """The two independently scored assessment phases."""

    PRE = "pre"
    POST = "post"


class ResponseDimension(StrEnum):
    """The three one-point dimensions in the project rubric."""

    IDENTIFY = "identify"
    EXPLAIN = "explain"
    CORRECT = "correct"


class SupportLevel(StrEnum):
    """Learner-facing support labels for the instructional sequence."""

    HIGH = "high"
    GUIDED = "guided"
    REDUCED = "reduced"
    MINIMAL = "minimal"


class AnswerChoice(BaseModel):
    """A structured learner response option."""

    model_config = ConfigDict(frozen=True)

    id: str = Field(min_length=1)
    label: str = Field(min_length=1)


class ResponseComponent(BaseModel):
    """One deterministically scored identify/explain/correct response."""

    model_config = ConfigDict(frozen=True)

    dimension: ResponseDimension
    prompt: str = Field(min_length=1)
    choices: tuple[AnswerChoice, ...] = Field(min_length=2)
    correct_answer: str = Field(min_length=1, exclude=True)

    @model_validator(mode="after")
    def correct_answer_must_be_a_choice(self) -> "ResponseComponent":
        choice_ids = [choice.id for choice in self.choices]
        if len(choice_ids) != len(set(choice_ids)):
            raise ValueError("response component choice ids must be unique")
        if self.correct_answer not in choice_ids:
            raise ValueError("correct_answer must match a response component choice")
        return self


class LearnerResponseComponent(BaseModel):
    """A response component safe to send before it is scored."""

    model_config = ConfigDict(frozen=True)

    dimension: ResponseDimension
    prompt: str = Field(min_length=1)
    choices: tuple[AnswerChoice, ...] = Field(min_length=2)


class AssessmentQuestion(BaseModel):
    """One three-point pre- or post-assessment debugging problem."""

    model_config = ConfigDict(frozen=True)

    id: str = Field(min_length=1)
    phase: AssessmentPhase
    title: str = Field(min_length=1)
    category: ErrorCategory
    code: str = Field(min_length=1)
    components: tuple[ResponseComponent, ...] = Field(min_length=3, max_length=3)

    @model_validator(mode="after")
    def contains_each_scoring_dimension_once(self) -> "AssessmentQuestion":
        dimensions = [component.dimension for component in self.components]
        if set(dimensions) != set(ResponseDimension) or len(dimensions) != len(
            set(dimensions)
        ):
            raise ValueError(
                "assessment questions require identify, explain, and correct exactly once"
            )
        return self


class LearnerAssessmentQuestion(BaseModel):
    """Assessment content that cannot reveal its answer key."""

    model_config = ConfigDict(frozen=True)

    id: str = Field(min_length=1)
    phase: AssessmentPhase
    title: str = Field(min_length=1)
    code: str = Field(min_length=1)
    components: tuple[LearnerResponseComponent, ...] = Field(
        min_length=3,
        max_length=3,
    )


class ComponentAnswer(BaseModel):
    """A learner's selected choice for one scoring dimension."""

    model_config = ConfigDict(frozen=True)

    dimension: ResponseDimension
    choice_id: str = Field(min_length=1, max_length=100)


class AssessmentQuestionSubmission(BaseModel):
    """A complete response to one three-point assessment question."""

    model_config = ConfigDict(frozen=True)

    question_id: str = Field(min_length=1)
    answers: tuple[ComponentAnswer, ...] = Field(min_length=3, max_length=3)

    @model_validator(mode="after")
    def answers_each_scoring_dimension_once(self) -> "AssessmentQuestionSubmission":
        dimensions = [answer.dimension for answer in self.answers]
        if set(dimensions) != set(ResponseDimension) or len(dimensions) != len(
            set(dimensions)
        ):
            raise ValueError(
                "assessment submissions require identify, explain, and correct exactly once"
            )
        return self


class AssessmentSubmission(BaseModel):
    """All three responses submitted together to avoid premature feedback."""

    model_config = ConfigDict(frozen=True)

    phase: AssessmentPhase
    responses: tuple[AssessmentQuestionSubmission, ...] = Field(
        min_length=3,
        max_length=3,
    )

    @model_validator(mode="after")
    def question_ids_must_be_unique(self) -> "AssessmentSubmission":
        question_ids = [response.question_id for response in self.responses]
        if len(question_ids) != len(set(question_ids)):
            raise ValueError("assessment question ids must be unique")
        return self


class QuestionScore(BaseModel):
    """A question subtotal returned only after an assessment is complete."""

    model_config = ConfigDict(frozen=True)

    question_id: str = Field(min_length=1)
    points: int = Field(ge=0, le=3)


class AssessmentResult(BaseModel):
    """The deterministic result for one completed assessment."""

    model_config = ConfigDict(frozen=True)

    phase: AssessmentPhase
    score: int = Field(ge=0, le=9)
    maximum_score: int = Field(default=9, ge=9, le=9)
    question_scores: tuple[QuestionScore, ...] = Field(min_length=3, max_length=3)

    @model_validator(mode="after")
    def total_matches_question_scores(self) -> "AssessmentResult":
        if self.score != sum(item.points for item in self.question_scores):
            raise ValueError("assessment score must equal the question-score total")
        return self


class InstructionalFeedback(BaseModel):
    """Targeted retry feedback for a response component and choice."""

    model_config = ConfigDict(frozen=True)

    dimension: ResponseDimension
    choice_id: str = Field(min_length=1)
    message: str = Field(min_length=1)


class InstructionalChallenge(BaseModel):
    """A Milestone 2 challenge with an explicit support profile."""

    model_config = ConfigDict(frozen=True)

    id: int = Field(gt=0)
    title: str = Field(min_length=1)
    category: ErrorCategory
    code: str = Field(min_length=1)
    trace_prompt: str = Field(min_length=1)
    components: tuple[ResponseComponent, ...] = Field(min_length=1, max_length=3)
    hints: tuple[str, ...] = Field(default=(), max_length=2)
    feedback: tuple[InstructionalFeedback, ...] = ()
    explanation: str = Field(min_length=1)
    support_level: SupportLevel
    scaffold_level: int = Field(ge=1, le=4)

    @model_validator(mode="after")
    def support_profile_is_consistent(self) -> "InstructionalChallenge":
        expected_levels = {
            SupportLevel.HIGH: 4,
            SupportLevel.GUIDED: 3,
            SupportLevel.REDUCED: 2,
            SupportLevel.MINIMAL: 1,
        }
        if self.scaffold_level != expected_levels[self.support_level]:
            raise ValueError("support_level and scaffold_level do not agree")
        if self.support_level is SupportLevel.HIGH and len(self.hints) != 2:
            raise ValueError("high-support challenges require two hints")
        if self.support_level is SupportLevel.MINIMAL and len(self.hints) > 1:
            raise ValueError("minimal-support challenges allow at most one hint")
        return self


class LearnerInstructionalChallenge(BaseModel):
    """Instructional content with answer keys and feedback rules removed."""

    model_config = ConfigDict(frozen=True)

    id: int = Field(gt=0)
    title: str = Field(min_length=1)
    code: str = Field(min_length=1)
    trace_prompt: str = Field(min_length=1)
    components: tuple[LearnerResponseComponent, ...] = Field(
        min_length=1,
        max_length=3,
    )
    hints: tuple[str, ...] = Field(default=(), max_length=2)
    support_level: SupportLevel
    scaffold_level: int = Field(ge=1, le=4)


class InstructionalSubmission(BaseModel):
    """A learner's complete response to one instructional challenge."""

    model_config = ConfigDict(frozen=True)

    answers: tuple[ComponentAnswer, ...] = Field(min_length=1, max_length=3)

    @model_validator(mode="after")
    def dimensions_must_be_unique(self) -> "InstructionalSubmission":
        dimensions = [answer.dimension for answer in self.answers]
        if len(dimensions) != len(set(dimensions)):
            raise ValueError("instructional response dimensions must be unique")
        return self


class ComponentEvaluation(BaseModel):
    """Correctness and guidance for one instructional response component."""

    model_config = ConfigDict(frozen=True)

    dimension: ResponseDimension
    correct: bool
    feedback: str = Field(min_length=1)


class InstructionalEvaluation(BaseModel):
    """Retry guidance, or the final explanation when every component is correct."""

    model_config = ConfigDict(frozen=True)

    correct: bool
    components: tuple[ComponentEvaluation, ...] = Field(min_length=1, max_length=3)
    explanation: str | None = None
    category: ErrorCategory | None = None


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
