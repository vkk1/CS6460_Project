"""Validation tests for the Milestone 2 learning-content contracts."""

import pytest
from pydantic import ValidationError

from api.models import (
    AnswerChoice,
    AssessmentPhase,
    AssessmentQuestion,
    AssessmentResult,
    ErrorCategory,
    InstructionalChallenge,
    LearnerAssessmentQuestion,
    QuestionScore,
    ResponseComponent,
    ResponseDimension,
    SupportLevel,
)


def _component(dimension: ResponseDimension) -> ResponseComponent:
    return ResponseComponent(
        dimension=dimension,
        prompt=f"Choose the {dimension.value} response.",
        choices=(
            AnswerChoice(id="correct", label="Correct response"),
            AnswerChoice(id="distractor", label="Plausible distractor"),
        ),
        correct_answer="correct",
    )


def test_assessment_requires_all_three_dimensions() -> None:
    with pytest.raises(ValidationError, match="identify, explain, and correct"):
        AssessmentQuestion(
            id="pre-1",
            phase=AssessmentPhase.PRE,
            title="A malformed function",
            category=ErrorCategory.SYNTAX,
            code="def greet()\n    print('hello')",
            components=(
                _component(ResponseDimension.IDENTIFY),
                _component(ResponseDimension.IDENTIFY),
                _component(ResponseDimension.CORRECT),
            ),
        )


def test_response_component_rejects_an_unknown_answer_key() -> None:
    with pytest.raises(ValidationError, match="correct_answer"):
        ResponseComponent(
            dimension=ResponseDimension.IDENTIFY,
            prompt="What is wrong?",
            choices=(
                AnswerChoice(id="a", label="Choice A"),
                AnswerChoice(id="b", label="Choice B"),
            ),
            correct_answer="missing",
        )


def test_learner_assessment_payload_does_not_include_answer_keys() -> None:
    question = AssessmentQuestion(
        id="pre-1",
        phase=AssessmentPhase.PRE,
        title="A malformed function",
        category=ErrorCategory.SYNTAX,
        code="def greet()\n    print('hello')",
        components=tuple(_component(dimension) for dimension in ResponseDimension),
    )

    learner_question = LearnerAssessmentQuestion.model_validate(
        question,
        from_attributes=True,
    )
    payload = learner_question.model_dump()

    assert "category" not in payload
    assert all("correct_answer" not in component for component in payload["components"])


def test_minimal_support_allows_zero_hints() -> None:
    challenge = InstructionalChallenge(
        id=4,
        title="Find the premature return",
        category=ErrorCategory.LOGICAL,
        code="def contains_even(values):\n    for value in values:\n        return value % 2 == 0",
        trace_prompt="Trace what happens after the first value.",
        components=(_component(ResponseDimension.IDENTIFY),),
        explanation="Returning inside the loop prevents later values from being checked.",
        support_level=SupportLevel.MINIMAL,
        scaffold_level=1,
    )

    assert challenge.hints == ()


def test_support_label_and_scaffold_level_must_agree() -> None:
    with pytest.raises(ValidationError, match="do not agree"):
        InstructionalChallenge(
            id=1,
            title="Trace the indices",
            category=ErrorCategory.RUNTIME,
            code="print([1][1])",
            trace_prompt="Compare the index with the list length.",
            components=(_component(ResponseDimension.IDENTIFY),),
            hints=("Count the items.", "Write down the valid indices."),
            explanation="The requested index is outside the list.",
            support_level=SupportLevel.HIGH,
            scaffold_level=1,
        )


def test_assessment_total_must_equal_question_subtotals() -> None:
    with pytest.raises(ValidationError, match="question-score total"):
        AssessmentResult(
            phase=AssessmentPhase.POST,
            score=8,
            question_scores=(
                QuestionScore(question_id="post-1", points=3),
                QuestionScore(question_id="post-2", points=2),
                QuestionScore(question_id="post-3", points=2),
            ),
        )
